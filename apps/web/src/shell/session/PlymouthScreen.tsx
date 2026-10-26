import { LOGOS } from '@portfolio/ui';
import { useEffect, useState } from 'react';
import { useKernel } from '../../platform/hooks.ts';
import { bootLogLines } from './boot-log.ts';
import styles from './PlymouthScreen.module.css';

const SPLASH_MS = 1500;

export function PlymouthScreen({ onDone }: { onDone: () => void }) {
  const kernel = useKernel();
  const [showLog, setShowLog] = useState(false);

  useEffect(() => {
    const timer = setTimeout(onDone, SPLASH_MS);
    const onKey = (event: KeyboardEvent) => {
      if (event.key === 'Escape') setShowLog((v) => !v);
      else onDone();
    };
    window.addEventListener('keydown', onKey);
    return () => {
      clearTimeout(timer);
      window.removeEventListener('keydown', onKey);
    };
  }, [onDone]);

  return (
    <div className={styles.plymouth} data-testid="plymouth" onPointerDown={onDone}>
      {showLog ? (
        <pre className={styles.log}>{bootLogLines(kernel.user.hostname).join('\n')}</pre>
      ) : (
        <>
          <img className={styles.logo} src={LOGOS.debian} alt="Debian" draggable={false} />
          <div className={styles.dots} aria-hidden="true">
            <span />
            <span />
            <span />
          </div>
        </>
      )}
    </div>
  );
}
