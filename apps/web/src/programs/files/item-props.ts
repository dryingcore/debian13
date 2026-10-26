import type { Stat } from '@portfolio/kernel';
import type { KeyboardEvent } from 'react';
import type { FormFactor } from '../sdk/index.ts';

export interface ItemHandlers {
  onSelect: (stat: Stat) => void;
  onOpen: (stat: Stat) => void;
}

/** Desktop: click selects, double click / Enter opens. Mobile: a tap opens. */
export function itemProps(
  stat: Stat,
  selected: boolean,
  formFactor: FormFactor,
  handlers: ItemHandlers,
) {
  return {
    'data-testid': 'file-item',
    'data-name': stat.name,
    'aria-selected': selected,
    onClick: () => {
      if (formFactor === 'mobile') handlers.onOpen(stat);
      else handlers.onSelect(stat);
    },
    onDoubleClick: () => {
      handlers.onOpen(stat);
    },
    onKeyDown: (event: KeyboardEvent) => {
      if (event.key === 'Enter') handlers.onOpen(stat);
    },
  };
}
