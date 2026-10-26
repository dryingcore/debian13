import { IconButton } from '@portfolio/ui';
import { useKernel, useTranslator } from '../../platform/hooks.ts';
import styles from './PoweredOffScreen.module.css';

export function PoweredOffScreen() {
  const kernel = useKernel();
  const t = useTranslator();
  return (
    <div className={styles.off} data-testid="powered-off">
      <IconButton
        icon="system-shutdown-symbolic"
        label={t('shell.session.powerOn')}
        size={32}
        className={styles.power}
        autoFocus
        onClick={() => {
          kernel.session.powerOn();
        }}
      />
    </div>
  );
}
