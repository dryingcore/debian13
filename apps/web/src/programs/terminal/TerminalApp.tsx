import '@xterm/xterm/css/xterm.css';
import { FitAddon } from '@xterm/addon-fit';
import { Terminal } from '@xterm/xterm';
import { useEffect, useRef } from 'react';
import type { ProgramComponent } from '../sdk/index.ts';
import { COMMANDS } from './commands/index.ts';
import { completeLine } from './completion.ts';
import { applyKey, emptyLine, type LineState, type TerminalKey } from './line-editor.ts';
import { createShell } from './shell/executor.ts';
import styles from './TerminalApp.module.css';

const SEQUENCES: Readonly<Record<string, TerminalKey>> = {
  '\r': { type: 'Enter' },
  '\x7f': { type: 'Backspace' },
  '\b': { type: 'Backspace' },
  '\x1b[A': { type: 'ArrowUp' },
  '\x1b[B': { type: 'ArrowDown' },
  '\x1b[C': { type: 'ArrowRight' },
  '\x1b[D': { type: 'ArrowLeft' },
  '\x1b[H': { type: 'Home' },
  '\x1b[1~': { type: 'Home' },
  '\x1b[F': { type: 'End' },
  '\x1b[4~': { type: 'End' },
  '\x1b[3~': { type: 'Delete' },
  '\t': { type: 'Tab' },
  '\x03': { type: 'CtrlC' },
  '\x0c': { type: 'CtrlL' },
};

/** GNOME Terminal-like dark palette. */
const THEME = {
  background: '#1d1d20',
  foreground: '#deddda',
  cursor: '#deddda',
  selectionBackground: '#3d3846',
  black: '#241f31',
  red: '#e01b24',
  green: '#33d17a',
  yellow: '#f6d32d',
  blue: '#3584e4',
  magenta: '#c061cb',
  cyan: '#33c7de',
  white: '#c0bfbc',
  brightBlack: '#5e5c64',
  brightRed: '#f66151',
  brightGreen: '#57e389',
  brightYellow: '#f8e45c',
  brightBlue: '#62a0ea',
  brightMagenta: '#dc8add',
  brightCyan: '#5bc8af',
  brightWhite: '#f6f5f4',
};

/** Drops control characters from pasted text (they would corrupt the line). */
const stripControl = (text: string) =>
  Array.from(text)
    .filter((ch) => ch >= ' ' && ch !== '\x7f')
    .join('');

const TerminalApp: ProgramComponent = ({ ctx }) => {
  const host = useRef<HTMLDivElement>(null);
  // The session outlives renders, but ctx changes with the language: always read the latest one.
  const latest = useRef(ctx);
  useEffect(() => {
    latest.current = ctx;
  });

  useEffect(() => {
    const element = host.current;
    if (!element) return;
    const term = new Terminal({
      fontFamily: "'DejaVu Sans Mono', monospace",
      fontSize: 14,
      cursorBlink: true,
      theme: THEME,
      allowProposedApi: false,
    });
    const fit = new FitAddon();
    term.loadAddon(fit);
    term.open(element);
    fit.fit();
    const observer = new ResizeObserver(() => {
      fit.fit();
    });
    observer.observe(element);

    const write = (text: string) => {
      term.write(text.replaceAll('\n', '\r\n'));
    };
    const program = new Proxy(ctx, {
      get: (_target, key) => Reflect.get(latest.current, key) as unknown,
    });
    const shell = createShell({
      program,
      commands: COMMANDS,
      write,
      clear: () => {
        term.clear();
      },
      cwd: ctx.args.path ?? ctx.home,
    });
    const prompt = () => {
      const cwd = shell.cwd();
      const shown =
        cwd === ctx.home
          ? '~'
          : cwd.startsWith(`${ctx.home}/`)
            ? `~${cwd.slice(ctx.home.length)}`
            : cwd;
      return `\x1b[1;32m${ctx.user.username}@${ctx.user.hostname}\x1b[0m:\x1b[1;34m${shown}\x1b[0m$ `;
    };

    let state: LineState = emptyLine;
    let busy = false;
    let finished = 0;
    const redraw = () => {
      term.write(`\r\x1b[K${prompt()}${state.line}`);
      const back = state.line.length - state.cursor;
      if (back > 0) term.write(`\x1b[${String(back)}D`);
    };

    write(`Debian GNU/Linux 13 (trixie) — ${ctx.t('terminal.welcome')}\n\n`);
    redraw();

    const handle = async (key: TerminalKey) => {
      const { state: next, effect } = applyKey(state, key, shell.history());
      if (effect === 'interrupt') {
        term.write('^C\r\n');
        state = next;
        // While a command runs, stop it; the submit branch redraws the prompt once it returns.
        if (busy) shell.interrupt();
        else redraw();
        return;
      }
      if (effect === 'clear') {
        term.clear();
        redraw();
        return;
      }
      if (effect === 'complete') {
        const result = await completeLine(state.line.slice(0, state.cursor), {
          names: shell.commandNames(),
          cwd: shell.cwd(),
          home: ctx.home,
          listDir: (dir) => ctx.fs.readdir(dir).catch(() => []),
        });
        if (result.candidates.length > 1) write(`\n${result.candidates.join('  ')}\n`);
        state = {
          ...state,
          line: result.line + state.line.slice(state.cursor),
          cursor: result.line.length,
        };
        redraw();
        return;
      }
      if (effect === 'submit') {
        const line = state.line;
        state = emptyLine;
        term.write('\r\n');
        busy = true;
        await shell.run(line);
        busy = false;
        redraw();
        // Lets tests (and assistive tooling) know a command line has completed.
        element.dataset['commands'] = String(++finished);
        return;
      }
      state = next;
      redraw();
    };

    const disposable = term.onData((data) => {
      if (busy && data !== '\x03') return;
      const known = SEQUENCES[data];
      if (known) {
        void handle(known);
        return;
      }
      if (data.startsWith('\x1b')) return;
      // Typed or pasted text (paste may contain several lines: run them one by one).
      const parts = data.replace(/\r\n/g, '\r').split('\r');
      void parts.reduce<Promise<void>>(async (previous, part, index) => {
        await previous;
        if (part) await handle({ type: 'char', value: stripControl(part) });
        if (index < parts.length - 1) await handle({ type: 'Enter' });
      }, Promise.resolve());
    });

    term.focus();
    return () => {
      disposable.dispose();
      observer.disconnect();
      term.dispose();
    };
    // One terminal session per window.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  return <div ref={host} className={styles.terminal} data-testid="terminal" data-commands="0" />;
};

export default TerminalApp;
