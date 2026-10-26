import { cx, Icon } from '@portfolio/ui';
import { iconForStat, xdgDisplayName } from '../sdk/index.ts';
import type { FileViewProps } from './FileGrid.tsx';
import { formatSize } from './files-model.ts';
import { itemProps } from './item-props.ts';
import styles from './FileList.module.css';

export function FileList({ ctx, entries, selected, ...handlers }: FileViewProps) {
  const date = new Intl.DateTimeFormat(ctx.locale, { dateStyle: 'short', timeStyle: 'short' });
  return (
    <div className={styles.list} role="listbox" aria-multiselectable="true">
      <div className={styles.head} aria-hidden="true">
        <span>{ctx.t('files.columnName')}</span>
        <span>{ctx.t('files.columnSize')}</span>
        <span>{ctx.t('files.columnModified')}</span>
      </div>
      {entries.map((stat) => (
        <button
          key={stat.path}
          type="button"
          role="option"
          className={cx(styles.row, selected.has(stat.path) && styles.selected)}
          {...itemProps(stat, selected.has(stat.path), ctx.formFactor, handlers)}
        >
          <span className={styles.name}>
            <Icon name={iconForStat(stat, ctx.home)} size={24} />
            {xdgDisplayName(stat.path, ctx.home, ctx.t)}
          </span>
          <span className={styles.dim}>
            {stat.kind === 'directory' ? '—' : formatSize(stat.size, ctx.locale)}
          </span>
          <span className={styles.dim}>{date.format(stat.mtime)}</span>
        </button>
      ))}
    </div>
  );
}
