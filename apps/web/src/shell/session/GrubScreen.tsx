import { useEffect, useState } from 'react';
import { useTranslator } from '../../platform/hooks.ts';
import styles from './GrubScreen.module.css';

const COUNTDOWN_SECONDS = 1;

export function GrubScreen({ onContinue }: { onContinue: () => void }) {
  const t = useTranslator();
  const [seconds, setSeconds] = useState(COUNTDOWN_SECONDS);

  useEffect(() => {
    if (seconds <= 0) {
      onContinue();
      return;
    }
    const timer = setTimeout(() => {
      setSeconds((s) => s - 1);
    }, 1000);
    return () => {
      clearTimeout(timer);
    };
  }, [seconds, onContinue]);

  useEffect(() => {
    const skip = () => {
      onContinue();
    };
    window.addEventListener('keydown', skip);
    return () => {
      window.removeEventListener('keydown', skip);
    };
  }, [onContinue]);

  return (
    <div className={styles.grub} data-testid="grub" onPointerDown={onContinue}>
      <p className={styles.version}>GNU GRUB version 2.12-9</p>
      <ul className={styles.menu}>
        <li className={styles.selected}>*Debian GNU/Linux</li>
        <li>{t('shell.session.grubAdvanced')}</li>
        <li>{t('shell.session.grubFirmware')}</li>
      </ul>
      <p className={styles.help}>
        {t('shell.session.grubHelp')}
        <br />
        {t('shell.session.grubCountdown', { seconds })}
      </p>
    </div>
  );
}
