import { useEffect, useLayoutEffect, useRef, useState, type ReactNode } from 'react';
import { createPortal } from 'react-dom';
import { focusableIn } from '../a11y/focus.ts';
import { cx } from '../cx.ts';
import styles from './Popover.module.css';

export interface PopoverProps {
  anchor: HTMLElement | null;
  open: boolean;
  onClose: () => void;
  placement?: 'bottom' | 'top' | 'bottom-end';
  className?: string;
  label?: string;
  children: ReactNode;
}

const GAP = 6;

export function Popover({
  anchor,
  open,
  onClose,
  placement = 'bottom',
  className,
  label,
  children,
}: PopoverProps) {
  const ref = useRef<HTMLDivElement>(null);
  const [position, setPosition] = useState<{ left: number; top: number } | null>(null);
  // Callers often pass an inline onClose: keep it out of the focus effect's dependencies,
  // or every parent re-render (a clock tick) would move focus back to the first item.
  const onCloseRef = useRef(onClose);
  useEffect(() => {
    onCloseRef.current = onClose;
  });

  useLayoutEffect(() => {
    if (!open || !anchor || !ref.current) return;
    const a = anchor.getBoundingClientRect();
    const p = ref.current.getBoundingClientRect();
    const centered = a.left + a.width / 2 - p.width / 2;
    const left = placement === 'bottom-end' ? a.right - p.width : centered;
    const top = placement === 'top' ? a.top - p.height - GAP : a.bottom + GAP;
    setPosition({
      left: Math.max(GAP, Math.min(left, window.innerWidth - p.width - GAP)),
      top: Math.max(GAP, top),
    });
  }, [open, anchor, placement]);

  useEffect(() => {
    if (!open) return;
    const root = ref.current;
    if (root) (focusableIn(root)[0] ?? root).focus();
    const onPointerDown = (event: PointerEvent) => {
      const target = event.target as Node;
      if (!root?.contains(target) && !anchor?.contains(target)) onCloseRef.current();
    };
    document.addEventListener('pointerdown', onPointerDown);
    return () => {
      document.removeEventListener('pointerdown', onPointerDown);
      anchor?.focus();
    };
  }, [open, anchor]);

  if (!open) return null;
  return createPortal(
    <div
      ref={ref}
      role="dialog"
      aria-label={label}
      tabIndex={-1}
      className={cx(styles.popover, className)}
      style={position ? { left: position.left, top: position.top } : { visibility: 'hidden' }}
      onKeyDown={(event) => {
        if (event.key === 'Escape') {
          event.stopPropagation();
          onClose();
        }
      }}
    >
      {children}
    </div>,
    document.body,
  );
}
