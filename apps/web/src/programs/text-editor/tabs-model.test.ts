import { describe, expect, it } from 'vitest';
import { initialTabs, isDirty, tabsReducer, type TabsState } from './tabs-model.ts';

const open = (state: TabsState, path: string, text: string) =>
  tabsReducer(state, { type: 'open', path, title: path.split('/').at(-1) ?? path, text });

describe('tabsReducer', () => {
  it('reuses the tab of an already open file', () => {
    let state = open(initialTabs, '/a.md', 'A');
    state = open(state, '/b.md', 'B');
    state = open(state, '/a.md', 'A');
    expect(state.tabs.map((t) => t.path)).toEqual(['/a.md', '/b.md']);
    expect(state.tabs.find((t) => t.id === state.activeId)?.path).toBe('/a.md');
  });

  it('tracks unsaved changes', () => {
    let state = open(initialTabs, '/a.md', 'A');
    const id = state.activeId ?? '';
    state = tabsReducer(state, { type: 'edit', id, text: 'A!' });
    expect(isDirty(state.tabs[0]!)).toBe(true);
    state = tabsReducer(state, { type: 'saved', id, path: '/a.md', title: 'a.md', text: 'A!' });
    expect(isDirty(state.tabs[0]!)).toBe(false);
  });

  it('keeps edits typed while a save was in flight', () => {
    let state = open(initialTabs, '/a.md', 'A');
    const id = state.activeId ?? '';
    state = tabsReducer(state, { type: 'edit', id, text: 'A!' });
    // Save starts with "A!", the user types on before the write resolves.
    state = tabsReducer(state, { type: 'edit', id, text: 'A!!' });
    state = tabsReducer(state, { type: 'saved', id, path: '/a.md', title: 'a.md', text: 'A!' });
    expect(isDirty(state.tabs[0]!)).toBe(true);
    // The watcher then reports the write itself: the newer text must survive.
    state = tabsReducer(state, { type: 'externalChange', path: '/a.md', text: 'A!' });
    expect(state.tabs[0]?.text).toBe('A!!');
  });

  it('reloads clean tabs on external changes but keeps unsaved edits', () => {
    let state = open(open(initialTabs, '/a.md', 'A'), '/b.md', 'B');
    const b = state.tabs[1]!.id;
    state = tabsReducer(state, { type: 'edit', id: b, text: 'B local' });
    state = tabsReducer(state, { type: 'externalChange', path: '/a.md', text: 'A disk' });
    state = tabsReducer(state, { type: 'externalChange', path: '/b.md', text: 'B disk' });
    expect(state.tabs.map((t) => t.text)).toEqual(['A disk', 'B local']);
    expect(isDirty(state.tabs[0]!)).toBe(false);
  });

  it('activates the neighbour when closing the active tab', () => {
    let state = open(open(open(initialTabs, '/a', ''), '/b', ''), '/c', '');
    state = tabsReducer(state, { type: 'activate', id: state.tabs[1]!.id });
    state = tabsReducer(state, { type: 'close', id: state.tabs[1]!.id });
    expect(state.tabs.map((t) => t.path)).toEqual(['/a', '/c']);
    expect(state.tabs.find((t) => t.id === state.activeId)?.path).toBe('/c');
    state = tabsReducer(state, { type: 'new', title: 'Sem título' });
    expect(state.tabs.at(-1)).toMatchObject({ path: null, title: 'Sem título', text: '' });
  });
});
