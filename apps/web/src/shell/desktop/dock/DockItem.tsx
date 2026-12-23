import { cx, Icon, isIconName } from '@portfolio/ui';
import type { MouseEvent } from 'react';
import type { DockEntry } from './dock-model.ts';
import styles from './Dock.module.css';

export interface DockItemProps {
  entry: DockEntry;
  icon: string;
  label: string;
  size: number;
  onActivate: () => void;
  onContextMenu: (event: MouseEvent) => void;
}

export function DockItem({ entry, icon, label, size, onActivate, onContextMenu }: DockItemProps) {
  return (
    <button
      type="button"
      className={cx(styles.item, entry.focused && styles.focused)}
      data-testid={`dock-item-${entry.appId}`}
      data-running={entry.running}
      aria-label={label}
      title={label}
      onClick={onActivate}
      onContextMenu={(event) => {
        event.preventDefault();
        onContextMenu(event);
      }}
    >
      {isIconName(icon) && <Icon name={icon} size={size} />}
      <span className={styles.dots} aria-hidden="true">
        {entry.windowIds.slice(0, 3).map((id) => (
          <span key={id} className={styles.dot} />
        ))}
      </span>
    </button>
  );
}
