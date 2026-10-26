import { formatDateTime } from '@portfolio/i18n';
import { Button, LOGOS } from '@portfolio/ui';
import { useKernel, useSettings, useTranslator } from '../../platform/hooks.ts';
import { useClock } from '../common/useClock.ts';
import styles from './LoginScreen.module.css';

export function LoginScreen() {
  const kernel = useKernel();
  const t = useTranslator();
  const locale = useSettings('region', 'locale');
  const now = useClock();

  return (
    <div className={styles.login} data-testid="login-screen">
      <div className={styles.topbar}>{formatDateTime(now, locale, 'topbar')}</div>
      <div className={styles.card}>
        <img className={styles.avatar} src={kernel.user.avatarUrl} alt="" draggable={false} />
        <h1 className={styles.name}>{kernel.user.displayName}</h1>
        <Button
          variant="pill"
          className={styles.button}
          autoFocus
          onClick={() => {
            void kernel.session.login();
          }}
        >
          {t('shell.session.login')}
        </Button>
      </div>
      <img className={styles.brand} src={LOGOS.debianText} alt="Debian" draggable={false} />
    </div>
  );
}
