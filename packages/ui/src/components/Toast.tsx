import { Icon } from '../icons/Icon.tsx';
import type { IconName } from '../icons/registry.ts';
import { IconButton } from './IconButton.tsx';
import styles from './Toast.module.css';

export interface ToastItem {
  id: string;
  title: string;
  body?: string;
  icon?: IconName;
}

export interface ToastStackProps {
  items: readonly ToastItem[];
  onDismiss: (id: string) => void;
  dismissLabel: string;
}

export function ToastStack({ items, onDismiss, dismissLabel }: ToastStackProps) {
  return (
    <div className={styles.stack} aria-live="polite">
      {items.map((item) => (
        <div key={item.id} role="status" className={styles.toast}>
          {item.icon && <Icon name={item.icon} size={32} />}
          <div className={styles.text}>
            <strong>{item.title}</strong>
            {item.body && <span>{item.body}</span>}
          </div>
          <IconButton
            icon="window-close-symbolic"
            label={dismissLabel}
            onClick={() => {
              onDismiss(item.id);
            }}
          />
        </div>
      ))}
    </div>
  );
}
