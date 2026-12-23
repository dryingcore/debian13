import type { ReactNode } from 'react';
import styles from './BoxedList.module.css';

export function BoxedList({ children, label }: { children: ReactNode; label?: string }) {
  return (
    <ul className={styles.list} aria-label={label}>
      {children}
    </ul>
  );
}

export interface BoxedListRowProps {
  title: string;
  subtitle?: string;
  prefix?: ReactNode;
  suffix?: ReactNode;
  onActivate?: () => void;
}

export function BoxedListRow({ title, subtitle, prefix, suffix, onActivate }: BoxedListRowProps) {
  const body = (
    <>
      {prefix}
      <span className={styles.text}>
        <span className={styles.title}>{title}</span>
        {subtitle && <span className={styles.subtitle}>{subtitle}</span>}
      </span>
      {suffix}
    </>
  );
  return (
    <li className={styles.item}>
      {onActivate ? (
        <button type="button" className={styles.row} onClick={onActivate}>
          {body}
        </button>
      ) : (
        <div className={styles.row}>{body}</div>
      )}
    </li>
  );
}
