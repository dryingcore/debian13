export type TerminalKey =
  | { type: 'char'; value: string }
  | {
      type:
        | 'Backspace'
        | 'Delete'
        | 'ArrowLeft'
        | 'ArrowRight'
        | 'ArrowUp'
        | 'ArrowDown'
        | 'Home'
        | 'End';
    }
  | { type: 'Enter' | 'Tab' | 'CtrlC' | 'CtrlL' };

export interface LineState {
  line: string;
  cursor: number;
  /** Position in the history while browsing it with ↑/↓ (null = editing the draft). */
  historyIndex: number | null;
  /** Line being typed before browsing the history. */
  draft: string;
}

export type LineEffect = 'submit' | 'complete' | 'clear' | 'interrupt';

export const emptyLine: LineState = { line: '', cursor: 0, historyIndex: null, draft: '' };

const at = (state: LineState, line: string, cursor = line.length): LineState => ({
  ...state,
  line,
  cursor,
});

/** Pure readline-like editing used by the xterm view. */
export function applyKey(
  state: LineState,
  key: TerminalKey,
  history: readonly string[],
): { state: LineState; effect?: LineEffect } {
  const { line, cursor } = state;
  switch (key.type) {
    case 'char':
      return {
        state: at(
          state,
          line.slice(0, cursor) + key.value + line.slice(cursor),
          cursor + key.value.length,
        ),
      };
    case 'Backspace':
      return cursor === 0
        ? { state }
        : { state: at(state, line.slice(0, cursor - 1) + line.slice(cursor), cursor - 1) };
    case 'Delete':
      return { state: at(state, line.slice(0, cursor) + line.slice(cursor + 1), cursor) };
    case 'ArrowLeft':
      return { state: { ...state, cursor: Math.max(0, cursor - 1) } };
    case 'ArrowRight':
      return { state: { ...state, cursor: Math.min(line.length, cursor + 1) } };
    case 'Home':
      return { state: { ...state, cursor: 0 } };
    case 'End':
      return { state: { ...state, cursor: line.length } };
    case 'ArrowUp': {
      if (history.length === 0) return { state };
      const index =
        state.historyIndex === null ? history.length - 1 : Math.max(0, state.historyIndex - 1);
      const draft = state.historyIndex === null ? line : state.draft;
      return { state: { ...at(state, history[index] ?? ''), historyIndex: index, draft } };
    }
    case 'ArrowDown': {
      if (state.historyIndex === null) return { state };
      const index = state.historyIndex + 1;
      if (index >= history.length)
        return { state: { ...at(state, state.draft), historyIndex: null, draft: '' } };
      return { state: { ...at(state, history[index] ?? ''), historyIndex: index } };
    }
    case 'Enter':
      return { state, effect: 'submit' };
    case 'Tab':
      return { state, effect: 'complete' };
    case 'CtrlL':
      return { state, effect: 'clear' };
    case 'CtrlC':
      return { state: emptyLine, effect: 'interrupt' };
  }
}
