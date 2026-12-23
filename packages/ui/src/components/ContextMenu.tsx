import { useEffect, useLayoutEffect, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import { Menu, type MenuItem } from './Menu.tsx';
import styles from './ContextMenu.module.css';

export interface ContextMenuProps {
  items: readonly MenuItem[];
  position: { x: number; y: number };
  onClose: () => void;
  label?: string;
}

const MARGIN = 4;

/** Places `size` at `point`, flipping/clamping so it stays inside `limit`. */
function fit(point: number, size: number, limit: number): number {
  const flipped = point + size > limit ? point - size : point;
  return Math.max(MARGIN, Math.min(flipped, limit - size - MARGIN));
}

export function ContextMenu({ items, position, onClose, label }: ContextMenuProps) {
  const ref = useRef<HTMLDivElement>(null);
  const [placed, setPlaced] = useState<{ left: number; top: number } | null>(null);

  useLayoutEffect(() => {
    if (!ref.current) return;
    const { width, height } = ref.current.getBoundingClientRect();
    setPlaced({
      left: fit(position.x, width, window.innerWidth),
      top: fit(position.y, height, window.innerHeight),
    });
  }, [position.x, position.y]);

  useEffect(() => {
    const onPointerDown = (event: PointerEvent) => {
      if (!ref.current?.contains(event.target as Node)) onClose();
    };
    document.addEventListener('pointerdown', onPointerDown);
    return () => {
      document.removeEventListener('pointerdown', onPointerDown);
    };
  }, [onClose]);

  // Portal: an ancestor with `transform`/`will-change` (window frames) would otherwise become the
  // containing block of this fixed-position menu and offset/clip it.
  return createPortal(
    <Menu
      ref={ref}
      items={items}
      onClose={onClose}
      label={label}
      className={styles.contextMenu}
      style={
        placed
          ? { left: placed.left, top: placed.top }
          : { left: position.x, top: position.y, visibility: 'hidden' }
      }
    />,
    document.body,
  );
}
