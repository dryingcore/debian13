import type { ReactNode } from 'react';
import { cx } from '../cx.ts';
import styles from './Card.module.css';

export interface CardProps {
  children: ReactNode;
  onClick?: (() => void) | undefined;
  className?: string | undefined;
  label?: string | undefined;
}

/** libadwaita-style card: an `article`, or a button when clickable. */
export function Card({ children, onClick, className, label }: CardProps) {
  if (onClick) {
    return (
      <button
        type="button"
        className={cx(styles.card, styles.clickable, className)}
        aria-label={label}
        onClick={onClick}
      >
        {children}
      </button>
    );
  }
  return (
    <article className={cx(styles.card, className)} aria-label={label}>
      {children}
    </article>
  );
}
