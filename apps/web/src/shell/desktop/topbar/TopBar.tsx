import { formatDateTime } from '@portfolio/i18n';
import { Icon, LOGOS, Popover } from '@portfolio/ui';
import { useState } from 'react';
import { useKernelStore, useSettings, useTranslator } from '../../../platform/hooks.ts';
import { programs } from '../../../programs/catalog/index.ts';
import { useClock } from '../../common/useClock.ts';
import { CalendarPopover } from './CalendarPopover.tsx';
import { QuickSettings } from './QuickSettings.tsx';
import styles from './TopBar.module.css';

export const TOPBAR_HEIGHT = 32;

export function TopBar({ onActivities }: { onActivities: () => void }) {
  const t = useTranslator();
  const locale = useSettings('region', 'locale');
  const muted = useSettings('sound', 'muted');
  const now = useClock();
  const focusedApp = useKernelStore(
    (k) => k.windows.store,
    (s) => (s.focusedId ? s.windows[s.focusedId]?.appId : undefined),
  );
  const appName = focusedApp && programs.find((p) => p.id === focusedApp)?.nameKey;
  const [calendarAnchor, setCalendarAnchor] = useState<HTMLButtonElement | null>(null);
  const [quickAnchor, setQuickAnchor] = useState<HTMLButtonElement | null>(null);
  const [open, setOpen] = useState<'calendar' | 'quick' | null>(null);
  const close = () => {
    setOpen(null);
  };

  return (
    <header className={styles.topbar} style={{ height: TOPBAR_HEIGHT }}>
      <div className={styles.left}>
        <button type="button" className={styles.item} onClick={onActivities}>
          <img src={LOGOS.debian} alt="" className={styles.swirl} />
          {t('shell.topbar.activities')}
        </button>
        {appName && <span className={styles.appName}>{t(appName)}</span>}
      </div>
      <button
        ref={setCalendarAnchor}
        type="button"
        className={styles.item}
        title={t('shell.topbar.calendar')}
        aria-haspopup="dialog"
        aria-expanded={open === 'calendar'}
        onClick={() => {
          setOpen(open === 'calendar' ? null : 'calendar');
        }}
      >
        {formatDateTime(now, locale, 'topbar')}
      </button>
      <div className={styles.right}>
        <button
          ref={setQuickAnchor}
          type="button"
          className={styles.item}
          aria-label={t('shell.topbar.systemMenu')}
          aria-expanded={open === 'quick'}
          onClick={() => {
            setOpen(open === 'quick' ? null : 'quick');
          }}
        >
          <Icon name="network-wireless-symbolic" />
          <Icon name={muted ? 'audio-volume-muted-symbolic' : 'audio-volume-high-symbolic'} />
          <Icon name="battery-full-symbolic" />
        </button>
      </div>
      <Popover
        anchor={calendarAnchor}
        open={open === 'calendar'}
        onClose={close}
        label={t('shell.topbar.calendar')}
      >
        <CalendarPopover now={now} />
      </Popover>
      <Popover
        anchor={quickAnchor}
        open={open === 'quick'}
        onClose={close}
        placement="bottom-end"
        label={t('shell.topbar.systemMenu')}
      >
        <QuickSettings onAction={close} />
      </Popover>
    </header>
  );
}
