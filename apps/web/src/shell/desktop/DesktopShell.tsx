import { useMemo, useState } from 'react';
import { useSettings } from '../../platform/hooks.ts';
import { programs } from '../../programs/catalog/index.ts';
import { NotificationToasts } from '../common/NotificationToasts.tsx';
import { useViewport } from '../common/useViewport.ts';
import { WindowLayer } from '../windows/WindowLayer.tsx';
import { AltTabSwitcher } from './AltTabSwitcher.tsx';
import { Dock } from './dock/Dock.tsx';
import { ActivitiesOverview } from './overview/ActivitiesOverview.tsx';
import { useShortcuts } from './useShortcuts.ts';
import { DesktopIcons } from './icons/DesktopIcons.tsx';
import { Wallpaper } from './Wallpaper.tsx';
import { dockReservedHeight } from './dock/dock-model.ts';
import { TOPBAR_HEIGHT, TopBar } from './topbar/TopBar.tsx';
import styles from './DesktopShell.module.css';

/** GNOME desktop: wallpaper, icons, windows, top bar, dock and notifications. */
export function DesktopShell({ locked = false }: { locked?: boolean }) {
  const viewport = useViewport();
  const dockSize = useSettings('dock', 'size');
  const intellihide = useSettings('dock', 'intellihide');
  // With intellihide the dock floats over windows, otherwise windows stop above it.
  const bottom = intellihide ? 0 : dockReservedHeight(dockSize);
  const workArea = useMemo(
    () => ({
      x: 0,
      y: TOPBAR_HEIGHT,
      width: viewport.width,
      height: viewport.height - TOPBAR_HEIGHT - bottom,
    }),
    [viewport.width, viewport.height, bottom],
  );

  const [overview, setOverview] = useState<{ mode: 'windows' | 'apps'; query: string } | null>(
    null,
  );
  const shortcuts = useMemo(
    () => ({
      toggleOverview: () => {
        setOverview((o) => (o ? null : { mode: 'windows', query: '' }));
      },
      openAppGrid: () => {
        setOverview({ mode: 'apps', query: '' });
      },
      typeToSearch: (text: string) => {
        setOverview((o) => o ?? { mode: 'windows', query: text });
      },
    }),
    [],
  );
  useShortcuts(shortcuts, !locked);

  return (
    <div className={styles.desktop} data-testid="desktop-shell">
      <Wallpaper />
      <DesktopIcons area={workArea} />
      <WindowLayer programs={programs} workArea={workArea} />
      {overview && !locked && (
        <ActivitiesOverview
          mode={overview.mode}
          initialQuery={overview.query}
          onClose={() => {
            setOverview(null);
          }}
        />
      )}
      <TopBar onActivities={shortcuts.toggleOverview} />
      <Dock onShowApps={shortcuts.openAppGrid} />
      <AltTabSwitcher enabled={!locked} />
      <NotificationToasts />
    </div>
  );
}
