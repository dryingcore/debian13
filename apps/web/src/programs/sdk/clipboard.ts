import { createStore, type StoreApi } from 'zustand/vanilla';

export type ClipboardState = { mode: 'copy' | 'cut'; paths: readonly string[] } | null;

export interface FileClipboard {
  store: StoreApi<ClipboardState>;
  get: () => ClipboardState;
  set: (state: NonNullable<ClipboardState>) => void;
  clear: () => void;
}

export function createFileClipboard(): FileClipboard {
  const store = createStore<ClipboardState>(() => null);
  return {
    store,
    get: () => store.getState(),
    set: (state) => {
      store.setState(state, true);
    },
    clear: () => {
      store.setState(null, true);
    },
  };
}

/** One clipboard for the whole session, shared by every Files window. */
export const fileClipboard = createFileClipboard();
