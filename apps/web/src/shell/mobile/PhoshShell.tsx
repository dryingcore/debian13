import { IconButton } from '@portfolio/ui';
import { useMemo, useState } from 'react';
import { useKernel, useTranslator } from '../../platform/hooks.ts';
import { programs } from '../../programs/catalog/index.ts';
import { NotificationToasts } from '../common/NotificationToasts.tsx';
import { useViewport } from '../common/useViewport.ts';
import { Wallpaper } from '../desktop/Wallpaper.tsx';
import { WindowLayer } from '../windows/WindowLayer.tsx';
import { PhoshAppSwitcher } from './PhoshAppSwitcher.tsx';
import { PhoshHome } from './PhoshHome.tsx';
import { PhoshQuickSettings } from './PhoshQuickSettings.tsx';
import { PHOSH_TOPBAR_HEIGHT, PhoshTopBar } from './PhoshTopBar.tsx';
import styles from './Phosh.module.css';
import { useSwipe } from './useSwipe.ts';

export const PHOSH_BOTTOM_BAR_HEIGHT = 32;

/** Phosh (GNOME on phones): full-screen apps, home grid, top/bottom bars with gestures. */
export function PhoshShell() {
  const kernel = useKernel();
  const t = useTranslator();
  const viewport = useViewport();
  const [overlay, setOverlay] = useState<'switcher' | 'quick' | null>(null);
  const workArea = useMemo(
    () => ({
      x: 0,
      y: PHOSH_TOPBAR_HEIGHT,
      width: viewport.width,
      height: viewport.height - PHOSH_TOPBAR_HEIGHT - PHOSH_BOTTOM_BAR_HEIGHT,
    }),
    [viewport.width, viewport.height],
  );
  const toggleSwitcher = () => {
    setOverlay((o) => (o === 'switcher' ? null : 'switcher'));
  };
  const swipe = useSwipe((direction) => {
    if (direction === 'up') setOverlay('switcher');
  }, toggleSwitcher);
  const goHome = () => {
    for (const id of kernel.windows.store.getState().order) kernel.windows.minimize(id);
    setOverlay(null);
  };

  return (
    <div className={styles.phosh} data-testid="phosh-shell">
      <Wallpaper />
      <div className={styles.homeArea} style={{ top: workArea.y, height: workArea.height }}>
        <PhoshHome />
      </div>
      <WindowLayer programs={programs} workArea={workArea} forceMaximized />
      <PhoshTopBar
        onOpenQuickSettings={() => {
          setOverlay('quick');
        }}
      />
      <footer
        className={styles.bottomBar}
        style={{ height: PHOSH_BOTTOM_BAR_HEIGHT }}
        data-testid="phosh-bottom-bar"
      >
        <IconButton
          icon="user-home-symbolic"
          label={t('shell.phosh.home')}
          className={styles.barButton}
          onClick={goHome}
        />
        <button
          type="button"
          className={styles.handle}
          aria-label={t('shell.phosh.openSwitcher')}
          aria-expanded={overlay === 'switcher'}
          {...swipe}
        >
          <span />
        </button>
        <span className={styles.barButton} />
      </footer>
      {overlay === 'switcher' && (
        <PhoshAppSwitcher
          onClose={() => {
            setOverlay(null);
          }}
        />
      )}
      {overlay === 'quick' && (
        <PhoshQuickSettings
          onClose={() => {
            setOverlay(null);
          }}
        />
      )}
      <NotificationToasts />
    </div>
  );
}
