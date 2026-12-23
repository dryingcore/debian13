import type { Stat } from '@portfolio/kernel';
import type { DragEvent, KeyboardEvent, MouseEvent } from 'react';
import type { FormFactor } from '../sdk/index.ts';

export interface SelectModifiers {
  toggle: boolean;
  range: boolean;
}

export interface ItemHandlers {
  onSelect: (stat: Stat, modifiers: SelectModifiers) => void;
  onOpen: (stat: Stat) => void;
  onContextMenu: (stat: Stat, x: number, y: number) => void;
  onDragStart: (stat: Stat, event: DragEvent) => void;
  /** Drop on a folder item. */
  onDropInto: (folder: Stat, transfer: DataTransfer, copy: boolean) => void;
}

/** Desktop: click selects (Ctrl toggles, Shift extends), double click / Enter opens. Mobile: tap opens. */
export function itemProps(
  stat: Stat,
  selected: boolean,
  formFactor: FormFactor,
  handlers: ItemHandlers,
  dimmed: boolean,
) {
  const isFolder = stat.kind === 'directory';
  return {
    'data-testid': 'file-item',
    'data-name': stat.name,
    'data-dimmed': dimmed,
    'aria-selected': selected,
    draggable: true,
    onClick: (event: MouseEvent) => {
      if (formFactor === 'mobile') handlers.onOpen(stat);
      else
        handlers.onSelect(stat, { toggle: event.ctrlKey || event.metaKey, range: event.shiftKey });
    },
    onDoubleClick: () => {
      handlers.onOpen(stat);
    },
    onKeyDown: (event: KeyboardEvent) => {
      if (event.key === 'Enter') handlers.onOpen(stat);
    },
    onContextMenu: (event: MouseEvent) => {
      event.preventDefault();
      event.stopPropagation();
      handlers.onContextMenu(stat, event.clientX, event.clientY);
    },
    onDragStart: (event: DragEvent) => {
      handlers.onDragStart(stat, event);
    },
    ...(isFolder
      ? {
          onDragOver: (event: DragEvent) => {
            event.preventDefault();
            event.stopPropagation();
          },
          onDrop: (event: DragEvent) => {
            event.preventDefault();
            event.stopPropagation();
            handlers.onDropInto(stat, event.dataTransfer, event.ctrlKey);
          },
        }
      : {}),
  };
}
