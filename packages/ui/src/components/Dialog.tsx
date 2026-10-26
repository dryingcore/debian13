import { useEffect, useId, useRef, type ReactNode } from 'react';
import { createPortal } from 'react-dom';
import { focusableIn, trapTab } from '../a11y/focus.ts';
import { Button, type ButtonVariant } from './Button.tsx';
import styles from './Dialog.module.css';

export interface DialogAction {
  label: string;
  variant?: ButtonVariant;
  onClick: () => void;
}

export interface DialogProps {
  title: string;
  open: boolean;
  onClose: () => void;
  actions: readonly DialogAction[];
  children?: ReactNode;
}

export function Dialog({ title, open, onClose, actions, children }: DialogProps) {
  const ref = useRef<HTMLDivElement>(null);
  const titleId = useId();

  useEffect(() => {
    if (!open || !ref.current) return;
    const previous = document.activeElement as HTMLElement | null;
    (focusableIn(ref.current)[0] ?? ref.current).focus();
    return () => previous?.focus();
  }, [open]);

  if (!open) return null;
  return createPortal(
    <div className={styles.backdrop}>
      <div
        ref={ref}
        role="dialog"
        aria-modal="true"
        aria-labelledby={titleId}
        tabIndex={-1}
        className={styles.dialog}
        onKeyDown={(event) => {
          if (event.key === 'Escape') {
            event.stopPropagation();
            onClose();
          } else if (ref.current) {
            trapTab(event, ref.current);
          }
        }}
      >
        <h2 id={titleId} className={styles.title}>
          {title}
        </h2>
        {children && <div className={styles.body}>{children}</div>}
        <div className={styles.actions}>
          {actions.map((action) => (
            <Button
              key={action.label}
              variant={action.variant ?? 'default'}
              onClick={action.onClick}
            >
              {action.label}
            </Button>
          ))}
        </div>
      </div>
    </div>,
    document.body,
  );
}
