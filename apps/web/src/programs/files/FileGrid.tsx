import type { Stat } from '@portfolio/kernel';
import { cx, Icon } from '@portfolio/ui';
import { iconForStat, xdgDisplayName, type ProgramContext } from '../sdk/index.ts';
import { itemProps, type ItemHandlers } from './item-props.ts';
import styles from './FileGrid.module.css';

export interface FileViewProps extends ItemHandlers {
  ctx: ProgramContext;
  entries: readonly Stat[];
  selected: ReadonlySet<string>;
}

export function FileGrid({ ctx, entries, selected, ...handlers }: FileViewProps) {
  return (
    <div className={styles.grid} role="listbox" aria-multiselectable="true">
      {entries.map((stat) => (
        <button
          key={stat.path}
          type="button"
          role="option"
          className={cx(styles.item, selected.has(stat.path) && styles.selected)}
          {...itemProps(stat, selected.has(stat.path), ctx.formFactor, handlers)}
        >
          <Icon name={iconForStat(stat, ctx.home)} size={64} />
          <span className={styles.name}>{xdgDisplayName(stat.path, ctx.home, ctx.t)}</span>
        </button>
      ))}
    </div>
  );
}
