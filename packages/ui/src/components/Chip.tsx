import type { ReactNode } from 'react';
import { cx } from '../cx.ts';
import styles from './Chip.module.css';

export interface ChipProps {
  children: ReactNode;
  /** Makes the chip a toggle button. */
  onClick?: (() => void) | undefined;
  selected?: boolean | undefined;
}

export function Chip({ children, onClick, selected = false }: ChipProps) {
  if (!onClick) return <span className={styles.chip}>{children}</span>;
  return (
    <button
      type="button"
      className={cx(styles.chip, styles.toggle, selected && styles.selected)}
      aria-pressed={selected}
      onClick={onClick}
    >
      {children}
    </button>
  );
}
