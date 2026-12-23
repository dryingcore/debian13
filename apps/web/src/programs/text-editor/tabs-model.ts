export interface EditorTab {
  id: string;
  /** null for a document that was never saved. */
  path: string | null;
  title: string;
  text: string;
  savedText: string;
}

export interface TabsState {
  tabs: EditorTab[];
  activeId: string | null;
  nextId: number;
}

export type TabsAction =
  | { type: 'open'; path: string; title: string; text: string }
  | { type: 'new'; title: string }
  | { type: 'edit'; id: string; text: string }
  /** `text` is what was written: edits typed during the write stay unsaved. */
  | { type: 'saved'; id: string; path: string; title: string; text: string }
  | { type: 'close'; id: string }
  | { type: 'activate'; id: string }
  | { type: 'externalChange'; path: string; text: string };

export const initialTabs: TabsState = { tabs: [], activeId: null, nextId: 1 };

export const isDirty = (tab: EditorTab) => tab.text !== tab.savedText;

function add(state: TabsState, tab: Omit<EditorTab, 'id'>): TabsState {
  const id = `tab-${String(state.nextId)}`;
  return { tabs: [...state.tabs, { ...tab, id }], activeId: id, nextId: state.nextId + 1 };
}

export function tabsReducer(state: TabsState, action: TabsAction): TabsState {
  switch (action.type) {
    case 'open': {
      const existing = state.tabs.find((t) => t.path === action.path);
      if (existing) return { ...state, activeId: existing.id };
      return add(state, {
        path: action.path,
        title: action.title,
        text: action.text,
        savedText: action.text,
      });
    }
    case 'new':
      return add(state, { path: null, title: action.title, text: '', savedText: '' });
    case 'edit':
      return {
        ...state,
        tabs: state.tabs.map((t) => (t.id === action.id ? { ...t, text: action.text } : t)),
      };
    case 'saved':
      return {
        ...state,
        tabs: state.tabs.map((t) =>
          t.id === action.id
            ? { ...t, path: action.path, title: action.title, savedText: action.text }
            : t,
        ),
      };
    case 'activate':
      return { ...state, activeId: action.id };
    case 'close': {
      const index = state.tabs.findIndex((t) => t.id === action.id);
      if (index === -1) return state;
      const tabs = state.tabs.filter((t) => t.id !== action.id);
      const activeId =
        state.activeId === action.id
          ? (tabs[Math.min(index, tabs.length - 1)]?.id ?? null)
          : state.activeId;
      return { ...state, tabs, activeId };
    }
    case 'externalChange':
      // A clean tab follows the file on disk; unsaved edits always win.
      return {
        ...state,
        tabs: state.tabs.map((t) =>
          t.path === action.path && !isDirty(t)
            ? { ...t, text: action.text, savedText: action.text }
            : t,
        ),
      };
  }
}
