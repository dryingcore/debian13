import { cx, Icon } from '@portfolio/ui';
import { iconForStat } from '../sdk/index.ts';
import { ItemName, type FileViewProps } from './FileGrid.tsx';
import { formatSize } from './files-model.ts';
import { itemProps } from './item-props.ts';
import styles from './FileList.module.css';

export function FileList(props: FileViewProps) {
  const { ctx, label, entries, selected, cutPaths, handlers } = props;
  const date = new Intl.DateTimeFormat(ctx.locale, { dateStyle: 'short', timeStyle: 'short' });
  return (
    <div className={styles.list} role="listbox" aria-multiselectable="true" aria-label={label}>
      <div className={styles.head} aria-hidden="true">
        <span>{ctx.t('files.columnName')}</span>
        <span>{ctx.t('files.columnSize')}</span>
        <span>{ctx.t('files.columnModified')}</span>
      </div>
      {entries.map((stat) => (
        <div
          key={stat.path}
          role="option"
          tabIndex={0}
          className={cx(styles.row, selected.has(stat.path) && styles.selected)}
          {...itemProps(
            stat,
            selected.has(stat.path),
            ctx.formFactor,
            handlers,
            cutPaths.has(stat.path),
          )}
        >
          <span className={styles.name}>
            <Icon name={iconForStat(stat, ctx.home)} size={24} />
            <ItemName stat={stat} {...props} />
          </span>
          <span className={styles.dim}>
            {stat.kind === 'directory' ? '—' : formatSize(stat.size, ctx.locale)}
          </span>
          <span className={styles.dim}>{date.format(stat.mtime)}</span>
        </div>
      ))}
    </div>
  );
}
