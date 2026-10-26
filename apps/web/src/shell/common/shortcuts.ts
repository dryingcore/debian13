export type ShortcutId =
  | 'overview'
  | 'appGrid'
  | 'switchWindows'
  | 'maximize'
  | 'tileLeft'
  | 'tileRight'
  | 'openTerminal'
  | 'closeApp';

export type ShortcutEvent = Pick<
  KeyboardEvent,
  'key' | 'code' | 'ctrlKey' | 'altKey' | 'shiftKey' | 'metaKey'
>;

const ARROWS: Readonly<Record<string, ShortcutId>> = {
  ArrowUp: 'maximize',
  ArrowLeft: 'tileLeft',
  ArrowRight: 'tileRight',
};

/**
 * GNOME keyboard shortcuts. Browsers often swallow Super, so each Super shortcut has a
 * Ctrl+Alt / Alt alternative (documented in docs/arquitetura/shell.md).
 * `Meta` alone means "overview"; callers apply it on key-up when no other key was pressed.
 */
export function matchShortcut(event: ShortcutEvent): ShortcutId | null {
  const key = event.key.length === 1 ? event.key.toLowerCase() : event.key;
  const superOnly = event.metaKey && !event.ctrlKey && !event.altKey;
  const ctrlAlt = event.ctrlKey && event.altKey && !event.metaKey;

  if (key === 'Meta' && !event.ctrlKey && !event.altKey && !event.shiftKey) return 'overview';
  if (key === 'F1' && event.altKey && !event.ctrlKey) return 'overview';
  if (key === 'Tab' && event.altKey && !event.ctrlKey && !event.metaKey) return 'switchWindows';
  if (superOnly && key === 'a') return 'appGrid';
  if ((superOnly || ctrlAlt) && ARROWS[key]) return ARROWS[key];
  if (ctrlAlt && key === 't') return 'openTerminal';
  if (event.ctrlKey && !event.altKey && !event.metaKey && !event.shiftKey && key === 'q')
    return 'closeApp';
  return null;
}
