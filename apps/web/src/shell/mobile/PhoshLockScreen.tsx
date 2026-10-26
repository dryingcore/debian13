import { formatDateTime } from '@portfolio/i18n';
import { Button } from '@portfolio/ui';
import { useKernel, useSettings, useTranslator } from '../../platform/hooks.ts';
import { useClock } from '../common/useClock.ts';
import styles from './Phosh.module.css';
import { useSwipe } from './useSwipe.ts';

/** Phosh lock screen; on phones it also replaces the GDM login (`login` → desktop). */
export function PhoshLockScreen() {
  const kernel = useKernel();
  const t = useTranslator();
  const locale = useSettings('region', 'locale');
  const now = useClock();
  const unlock = () => {
    const { state } = kernel.session.store.getState();
    if (state === 'login') void kernel.session.login();
    else kernel.session.unlock();
  };
  const swipe = useSwipe((direction) => {
    if (direction === 'up') unlock();
  });
  const date = new Intl.DateTimeFormat(locale, {
    weekday: 'long',
    day: 'numeric',
    month: 'long',
  }).format(now);

  return (
    <div className={styles.lock} data-testid="phosh-lock" {...swipe}>
      <time className={styles.lockTime}>{formatDateTime(now, locale, 'clock')}</time>
      <p className={styles.lockDate}>{date}</p>
      <div className={styles.lockBottom}>
        <p>{t('shell.phosh.swipeHint')}</p>
        <Button variant="pill" onClick={unlock}>
          {t('shell.phosh.unlock')}
        </Button>
      </div>
    </div>
  );
}
