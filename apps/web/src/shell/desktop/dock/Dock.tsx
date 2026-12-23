import type { MenuItem } from '@portfolio/ui';
import { ContextMenu, cx, Icon } from '@portfolio/ui';
import { useEffect, useRef, useState } from 'react';
import { useKernel, useKernelStore, useSettings, useTranslator } from '../../../platform/hooks.ts';
import { programs } from '../../../programs/catalog/index.ts';
import { DOCK_ICON_SIZE, dockClickAction, dockEntries, type DockEntry } from './dock-model.ts';
import { DockItem } from './DockItem.tsx';
import styles from './Dock.module.css';

const REVEAL_EDGE_PX = 4;

/** Hides the dock while a window overlaps it, revealing it when the pointer reaches the bottom edge. */
function useIntellihide(enabled: boolean, ref: React.RefObject<HTMLElement | null>): boolean {
  const windows = useKernelStore(
    (k) => k.windows.store,
    (s) => s.windows,
  );
  const [pointerNear, setPointerNear] = useState(false);
  const [rect, setRect] = useState<DOMRect | null>(null);

  useEffect(() => {
    const element = ref.current;
    if (!enabled || !element) return;
    const measure = () => {
      setRect(element.getBoundingClientRect());
    };
    measure();
    const observer = new ResizeObserver(measure);
    observer.observe(element);
    const onMove = (event: PointerEvent) => {
      const box = element.getBoundingClientRect();
      setPointerNear(
        event.clientY >= window.innerHeight - REVEAL_EDGE_PX || event.clientY >= box.top - 8,
      );
    };
    window.addEventListener('pointermove', onMove);
    window.addEventListener('resize', measure);
    return () => {
      observer.disconnect();
      window.removeEventListener('pointermove', onMove);
      window.removeEventListener('resize', measure);
    };
  }, [enabled, ref]);

  if (!enabled || pointerNear || !rect) return false;
  return Object.values(windows).some(
    (w) =>
      w.state !== 'minimized' &&
      w.bounds.x < rect.right &&
      w.bounds.x + w.bounds.width > rect.left &&
      w.bounds.y + w.bounds.height > rect.top,
  );
}

export function Dock({ onShowApps }: { onShowApps: () => void }) {
  const kernel = useKernel();
  const t = useTranslator();
  const size = useSettings('dock', 'size');
  const intellihide = useSettings('dock', 'intellihide');
  const pinned = useSettings('dock', 'pinned');
  const processes = useKernelStore(
    (k) => k.processes.store,
    (s) => s.processes,
  );
  const windows = useKernelStore(
    (k) => k.windows.store,
    (s) => s,
  );
  const [menu, setMenu] = useState<{ entry: DockEntry; x: number; y: number } | null>(null);
  const ref = useRef<HTMLElement>(null);
  const hidden = useIntellihide(intellihide, ref);
  const entries = dockEntries({
    manifests: programs,
    pinned,
    processes: Object.values(processes),
    windows,
  });
  const iconSize = DOCK_ICON_SIZE[size];
  const pinnedIds = entries.filter((e) => e.pinned).map((e) => e.appId);

  const activate = (entry: DockEntry) => {
    const action = dockClickAction(entry, kernel.windows.store.getState());
    if (action.type === 'launch') void kernel.launch(entry.appId);
    else if (action.type === 'minimize') kernel.windows.minimize(action.windowId);
    else kernel.windows.focus(action.windowId);
  };

  const menuItems = (entry: DockEntry): MenuItem[] => {
    const manifest = programs.find((p) => p.id === entry.appId);
    const items: MenuItem[] = [];
    if (manifest && !manifest.singleInstance) {
      items.push({
        id: 'new',
        label: t('shell.dock.newWindow'),
        onSelect: () => void kernel.launch(entry.appId),
      });
    }
    items.push({
      id: 'pin',
      label: entry.pinned ? t('shell.dock.unpin') : t('shell.dock.pin'),
      onSelect: () =>
        void kernel.settings.set(
          'dock',
          'pinned',
          entry.pinned ? pinnedIds.filter((id) => id !== entry.appId) : [...pinnedIds, entry.appId],
        ),
    });
    if (entry.running) {
      items.push({ type: 'separator' });
      items.push({
        id: 'quit',
        label: t('shell.dock.quit'),
        onSelect: () => {
          for (const id of entry.windowIds) kernel.closeWindow(id);
        },
      });
    }
    return items;
  };

  const pinnedEntries = entries.filter((e) => e.pinned);
  const runningEntries = entries.filter((e) => !e.pinned);

  return (
    <>
      <nav
        ref={ref}
        className={cx(styles.dock, hidden && styles.hidden)}
        aria-label={t('shell.dock.label')}
        data-testid="dock"
      >
        {[pinnedEntries, runningEntries].map((group, index) =>
          group.length === 0 ? null : (
            <div key={index} className={styles.group}>
              {index === 1 && <span className={styles.separator} aria-hidden="true" />}
              {group.map((entry) => {
                const manifest = programs.find((p) => p.id === entry.appId);
                if (!manifest) return null;
                return (
                  <DockItem
                    key={entry.appId}
                    entry={entry}
                    icon={manifest.icon}
                    label={t(manifest.nameKey)}
                    size={iconSize}
                    onActivate={() => {
                      activate(entry);
                    }}
                    onContextMenu={(event) => {
                      setMenu({ entry, x: event.clientX, y: event.clientY });
                    }}
                  />
                );
              })}
            </div>
          ),
        )}
        <span className={styles.separator} aria-hidden="true" />
        <button
          type="button"
          className={styles.item}
          aria-label={t('shell.dock.showApps')}
          title={t('shell.dock.showApps')}
          data-testid="dock-show-apps"
          onClick={onShowApps}
        >
          <span className={styles.appGrid} style={{ width: iconSize, height: iconSize }}>
            <Icon name="view-app-grid-symbolic" size={Math.round(iconSize / 2)} />
          </span>
        </button>
      </nav>
      {menu && (
        <ContextMenu
          items={menuItems(menu.entry)}
          position={{ x: menu.x, y: menu.y }}
          onClose={() => {
            setMenu(null);
          }}
        />
      )}
    </>
  );
}
