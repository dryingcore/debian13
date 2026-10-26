import { useTranslator } from '../../platform/hooks.ts';
import { QuickSettings } from '../desktop/topbar/QuickSettings.tsx';
import styles from './Phosh.module.css';
import { useSwipe } from './useSwipe.ts';

/** Pull-down sheet with the same quick settings as the desktop system menu. */
export function PhoshQuickSettings({ onClose }: { onClose: () => void }) {
  const t = useTranslator();
  const swipe = useSwipe((direction) => {
    if (direction === 'up') onClose();
  });
  return (
    <div
      className={styles.sheetBackdrop}
      onClick={(event) => {
        if (event.target === event.currentTarget) onClose();
      }}
    >
      <div
        className={styles.sheet}
        role="dialog"
        aria-label={t('shell.phosh.quickSettings')}
        data-testid="phosh-quick-settings"
        {...swipe}
      >
        <QuickSettings onAction={onClose} />
      </div>
    </div>
  );
}
