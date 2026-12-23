import { cx, Icon, isIconName } from '@portfolio/ui';
import { useEffect, useRef, useState } from 'react';
import { useKernel, useTranslator } from '../../platform/hooks.ts';
import { programs } from '../../programs/catalog/index.ts';
import styles from './AltTabSwitcher.module.css';

/** Apps in most-recently-focused order with their top window. */
function appsByFocus(
  order: readonly string[],
  windows: Readonly<Record<string, { appId: string }>>,
) {
  const seen = new Map<string, string>();
  for (const id of [...order].reverse()) {
    const appId = windows[id]?.appId;
    if (appId && !seen.has(appId)) seen.set(appId, id);
  }
  return [...seen].map(([appId, windowId]) => ({ appId, windowId }));
}

/** Hold Alt and press Tab to cycle through apps; releasing Alt focuses the selection. */
export function AltTabSwitcher({ enabled = true }: { enabled?: boolean }) {
  const kernel = useKernel();
  const t = useTranslator();
  const [state, setState] = useState<{
    apps: Array<{ appId: string; windowId: string }>;
    index: number;
  } | null>(null);
  const stateRef = useRef(state);
  useEffect(() => {
    stateRef.current = state;
  }, [state]);

  useEffect(() => {
    if (!enabled) return;
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key !== 'Tab' || !event.altKey) return;
      event.preventDefault();
      const current = stateRef.current;
      if (!current) {
        const { order, windows } = kernel.windows.store.getState();
        const apps = appsByFocus(order, windows);
        if (apps.length > 0) setState({ apps, index: apps.length > 1 ? 1 : 0 });
        return;
      }
      const step = event.shiftKey ? -1 : 1;
      setState({
        ...current,
        index: (current.index + step + current.apps.length) % current.apps.length,
      });
    };
    const onKeyUp = (event: KeyboardEvent) => {
      const current = stateRef.current;
      if (event.key !== 'Alt' || !current) return;
      const chosen = current.apps[current.index];
      if (chosen) kernel.windows.focus(chosen.windowId);
      setState(null);
    };
    window.addEventListener('keydown', onKeyDown, true);
    window.addEventListener('keyup', onKeyUp, true);
    return () => {
      window.removeEventListener('keydown', onKeyDown, true);
      window.removeEventListener('keyup', onKeyUp, true);
    };
  }, [kernel, enabled]);

  if (!state) return null;
  return (
    <div
      className={styles.switcher}
      role="listbox"
      aria-label={t('shell.altTab.label')}
      data-testid="alt-tab"
    >
      {state.apps.map(({ appId }, index) => {
        const manifest = programs.find((p) => p.id === appId);
        if (!manifest) return null;
        return (
          <div
            key={appId}
            role="option"
            aria-selected={index === state.index}
            className={cx(styles.app, index === state.index && styles.active)}
          >
            {isIconName(manifest.icon) && <Icon name={manifest.icon} size={72} />}
            <span>{t(manifest.nameKey)}</span>
          </div>
        );
      })}
    </div>
  );
}
