import { describe, expect, it } from 'vitest';
import { applyKey, emptyLine, type LineState } from './line-editor.ts';

const typeText = (state: LineState, text: string, history: readonly string[] = []) =>
  Array.from(text).reduce(
    (s, ch) => applyKey(s, { type: 'char', value: ch }, history).state,
    state,
  );

describe('applyKey', () => {
  it('inserts at the cursor and edits in the middle', () => {
    let state = typeText(emptyLine, 'lsa');
    state = applyKey(state, { type: 'ArrowLeft' }, []).state;
    state = applyKey(state, { type: 'char', value: ' ' }, []).state;
    expect(state).toMatchObject({ line: 'ls a', cursor: 3 });
    state = applyKey(state, { type: 'Backspace' }, []).state;
    expect(state.line).toBe('lsa');
    state = applyKey(state, { type: 'Home' }, []).state;
    state = applyKey(state, { type: 'Delete' }, []).state;
    expect(state).toMatchObject({ line: 'sa', cursor: 0 });
  });

  it('walks the history and returns to the draft', () => {
    const history = ['echo 1', 'echo 2'];
    let state = typeText(emptyLine, 'dra', history);
    state = applyKey(state, { type: 'ArrowUp' }, history).state;
    expect(state.line).toBe('echo 2');
    state = applyKey(state, { type: 'ArrowUp' }, history).state;
    expect(state.line).toBe('echo 1');
    state = applyKey(state, { type: 'ArrowUp' }, history).state;
    expect(state.line).toBe('echo 1');
    state = applyKey(state, { type: 'ArrowDown' }, history).state;
    state = applyKey(state, { type: 'ArrowDown' }, history).state;
    expect(state).toMatchObject({ line: 'dra', cursor: 3, historyIndex: null });
  });

  it('signals submit, completion, clear and interrupt', () => {
    const state = typeText(emptyLine, 'ls');
    expect(applyKey(state, { type: 'Enter' }, []).effect).toBe('submit');
    expect(applyKey(state, { type: 'Tab' }, []).effect).toBe('complete');
    expect(applyKey(state, { type: 'CtrlL' }, []).effect).toBe('clear');
    const interrupted = applyKey(state, { type: 'CtrlC' }, []);
    expect(interrupted.effect).toBe('interrupt');
    expect(interrupted.state).toEqual(emptyLine);
  });
});
