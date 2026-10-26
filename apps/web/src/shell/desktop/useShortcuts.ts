import { useEffect } from 'react';
import { useKernel } from '../../platform/hooks.ts';
import { matchShortcut } from '../common/shortcuts.ts';

export interface ShortcutHandlers {
  toggleOverview: () => void;
  openAppGrid: () => void;
  /** Starts the overview with a typed character (GNOME "type to search"). */
  typeToSearch: (text: string) => void;
}

const isEditable = (element: Element | null) =>
  element instanceof HTMLInputElement ||
  element instanceof HTMLTextAreaElement ||
  (element instanceof HTMLElement && element.isContentEditable);

/** Global desktop shortcuts (Alt+Tab is handled by AltTabSwitcher). */
export function useShortcuts(handlers: ShortcutHandlers): void {
  const kernel = useKernel();

  useEffect(() => {
    let superAlone = false;
    const focusedWindow = () => kernel.windows.store.getState().focusedId;

    const onKeyDown = (event: KeyboardEvent) => {
      superAlone = event.key === 'Meta';
      const id = matchShortcut(event);
      const focused = focusedWindow();
      switch (id) {
        case 'overview':
          if (event.key === 'Meta') return; // applied on key-up
          handlers.toggleOverview();
          break;
        case 'appGrid':
          handlers.openAppGrid();
          break;
        case 'maximize':
          if (focused) kernel.windows.toggleMaximize(focused);
          break;
        case 'tileLeft':
        case 'tileRight':
          if (focused) kernel.windows.tile(focused, id === 'tileLeft' ? 'left' : 'right');
          break;
        case 'openTerminal':
          if (kernel.registry.get('terminal')) void kernel.launch('terminal');
          break;
        case 'closeApp':
          if (focused) kernel.closeWindow(focused);
          break;
        case 'switchWindows':
          return;
        case null: {
          const printable =
            event.key.length === 1 && !event.ctrlKey && !event.altKey && !event.metaKey;
          if (printable && !focused && !isEditable(document.activeElement)) {
            event.preventDefault();
            handlers.typeToSearch(event.key);
          }
          return;
        }
      }
      event.preventDefault();
    };

    const onKeyUp = (event: KeyboardEvent) => {
      if (event.key === 'Meta' && superAlone) handlers.toggleOverview();
      superAlone = false;
    };

    window.addEventListener('keydown', onKeyDown);
    window.addEventListener('keyup', onKeyUp);
    return () => {
      window.removeEventListener('keydown', onKeyDown);
      window.removeEventListener('keyup', onKeyUp);
    };
  }, [kernel, handlers]);
}
