import { formatDateTime } from '@portfolio/i18n';
import { useEffect, useRef } from 'react';
import { useKernel, useSettings, useTranslator } from '../../platform/hooks.ts';
import { useClock } from '../common/useClock.ts';
import styles from './LockScreen.module.css';

const SWIPE_UP_PX = 120;

export function LockScreen() {
  const kernel = useKernel();
  const t = useTranslator();
  const locale = useSettings('region', 'locale');
  const now = useClock();
  const startY = useRef<number | null>(null);

  useEffect(() => {
    const unlock = () => {
      kernel.session.unlock();
    };
    window.addEventListener('keydown', unlock);
    return () => {
      window.removeEventListener('keydown', unlock);
    };
  }, [kernel]);

  const date = new Intl.DateTimeFormat(locale, {
    weekday: 'long',
    day: 'numeric',
    month: 'long',
  }).format(now);

  return (
    <div
      className={styles.lock}
      data-testid="lock-screen"
      onPointerDown={(event) => {
        startY.current = event.clientY;
      }}
      onPointerUp={(event) => {
        const start = startY.current;
        startY.current = null;
        // A tap or an upward swipe unlocks (GNOME/Phosh behaviour).
        if (
          start === null ||
          start - event.clientY > SWIPE_UP_PX ||
          Math.abs(start - event.clientY) < 10
        ) {
          kernel.session.unlock();
        }
      }}
    >
      <time className={styles.time}>{formatDateTime(now, locale, 'clock')}</time>
      <p className={styles.date}>{date}</p>
      <p className={styles.hint}>{t('shell.session.unlockHint')}</p>
    </div>
  );
}
