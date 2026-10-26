import type { Stat } from '@portfolio/kernel';
import { cx, Icon } from '@portfolio/ui';
import { iconForStat, xdgDisplayName, type ProgramContext } from '../sdk/index.ts';
import { itemProps, type ItemHandlers } from './item-props.ts';
import { RenameField } from './RenameField.tsx';
import styles from './FileGrid.module.css';

export interface FileViewProps {
  ctx: ProgramContext;
  /** Accessible name of the listbox (current folder). */
  label: string;
  entries: readonly Stat[];
  selected: ReadonlySet<string>;
  cutPaths: ReadonlySet<string>;
  renaming: string | null;
  onRename: (stat: Stat, name: string) => void;
  onRenameCancel: () => void;
  handlers: ItemHandlers;
}

export function ItemName({
  stat,
  ctx,
  renaming,
  onRename,
  onRenameCancel,
}: Pick<FileViewProps, 'ctx' | 'renaming' | 'onRename' | 'onRenameCancel'> & { stat: Stat }) {
  if (renaming === stat.path) {
    return (
      <RenameField
        initial={stat.name}
        label={ctx.t('files.renameLabel')}
        onConfirm={(name) => {
          onRename(stat, name);
        }}
        onCancel={onRenameCancel}
      />
    );
  }
  return <>{xdgDisplayName(stat.path, ctx.home, ctx.t)}</>;
}

export function FileGrid(props: FileViewProps) {
  const { ctx, label, entries, selected, cutPaths, handlers } = props;
  return (
    <div className={styles.grid} role="listbox" aria-multiselectable="true" aria-label={label}>
      {entries.map((stat) => (
        <div
          key={stat.path}
          role="option"
          tabIndex={0}
          className={cx(styles.item, selected.has(stat.path) && styles.selected)}
          {...itemProps(
            stat,
            selected.has(stat.path),
            ctx.formFactor,
            handlers,
            cutPaths.has(stat.path),
          )}
        >
          <Icon name={iconForStat(stat, ctx.home)} size={64} />
          <span className={styles.name}>
            <ItemName stat={stat} {...props} />
          </span>
        </div>
      ))}
    </div>
  );
}
