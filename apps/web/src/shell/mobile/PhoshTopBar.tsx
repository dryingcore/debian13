import { formatDateTime } from '@portfolio/i18n';
import { Icon } from '@portfolio/ui';
import { useSettings, useTranslator } from '../../platform/hooks.ts';
import { useClock } from '../common/useClock.ts';
import styles from './Phosh.module.css';
import { useSwipe } from './useSwipe.ts';

export const PHOSH_TOPBAR_HEIGHT = 28;

export function PhoshTopBar({ onOpenQuickSettings }: { onOpenQuickSettings: () => void }) {
  const t = useTranslator();
  const locale = useSettings('region', 'locale');
  const muted = useSettings('sound', 'muted');
  const now = useClock();
  const swipe = useSwipe((direction) => {
    if (direction === 'down') onOpenQuickSettings();
  }, onOpenQuickSettings);

  return (
    <header className={styles.topbar} style={{ height: PHOSH_TOPBAR_HEIGHT }} {...swipe}>
      <span>{formatDateTime(now, locale, 'clock')}</span>
      <button
        type="button"
        className={styles.status}
        aria-label={t('shell.phosh.quickSettings')}
        onClick={onOpenQuickSettings}
      >
        <Icon name="network-wireless-symbolic" />
        <Icon name={muted ? 'audio-volume-muted-symbolic' : 'audio-volume-high-symbolic'} />
        <Icon name="battery-full-symbolic" />
      </button>
    </header>
  );
}
