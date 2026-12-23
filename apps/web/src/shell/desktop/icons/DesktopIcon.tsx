import { cx, Icon } from '@portfolio/ui';
import type { PointerEvent } from 'react';
import type { DesktopItem } from './desktop-items.ts';
import { CELL_HEIGHT, CELL_WIDTH, type Cell } from './desktop-icons-model.ts';
import styles from './DesktopIcons.module.css';

export interface DesktopIconProps {
  item: DesktopItem;
  cell: Cell;
  selected: boolean;
  onPointerDown: (event: PointerEvent<HTMLButtonElement>) => void;
  onOpen: () => void;
  onContextMenu: (x: number, y: number) => void;
}

export function DesktopIcon({
  item,
  cell,
  selected,
  onPointerDown,
  onOpen,
  onContextMenu,
}: DesktopIconProps) {
  return (
    <button
      type="button"
      role="option"
      aria-selected={selected}
      data-testid="desktop-icon"
      data-key={item.key}
      className={cx(styles.icon, selected && styles.selected)}
      style={{ left: cell.col * CELL_WIDTH, top: cell.row * CELL_HEIGHT }}
      onPointerDown={onPointerDown}
      onDoubleClick={onOpen}
      onKeyDown={(event) => {
        if (event.key === 'Enter') onOpen();
      }}
      onContextMenu={(event) => {
        event.preventDefault();
        onContextMenu(event.clientX, event.clientY);
      }}
    >
      <Icon name={item.icon} size={56} />
      <span className={styles.label}>{item.label}</span>
    </button>
  );
}
