import type { TrashItem } from '@portfolio/kernel';
import { Button, cx, Dialog, Icon } from '@portfolio/ui';
import { useEffect, useState } from 'react';
import { iconForStat, type ProgramContext } from '../sdk/index.ts';
import styles from './TrashView.module.css';

export function TrashView({ ctx }: { ctx: ProgramContext }) {
  const [items, setItems] = useState<TrashItem[]>([]);
  const [selected, setSelected] = useState<ReadonlySet<string>>(new Set());
  const [confirmEmpty, setConfirmEmpty] = useState(false);

  useEffect(() => {
    let active = true;
    const load = () => {
      void ctx.trash.list().then((list) => {
        if (active) setItems(list);
      });
    };
    load();
    const off = ctx.fs.watch(ctx.trash.filesDir, load);
    return () => {
      active = false;
      off();
    };
  }, [ctx]);

  // One failing item (e.g. already restored from another window) must not stop the others.
  const report = (count: number) => {
    if (count > 0) {
      ctx.notify({
        title: ctx.t('files.operationFailed', { count }),
        icon: 'dialog-warning-symbolic',
      });
    }
  };
  const each = async (action: (name: string) => Promise<unknown>) => {
    let failed = 0;
    for (const name of selected) {
      try {
        await action(name);
      } catch {
        failed++;
      }
    }
    setSelected(new Set());
    report(failed);
  };
  const date = new Intl.DateTimeFormat(ctx.locale, { dateStyle: 'short', timeStyle: 'short' });

  return (
    <div className={styles.trash} data-testid="trash-view">
      <div className={styles.actions}>
        <Button
          disabled={selected.size === 0}
          onClick={() => void each((name) => ctx.trash.restore(name))}
        >
          {ctx.t('files.restore')}
        </Button>
        <Button
          disabled={selected.size === 0}
          variant="destructive"
          onClick={() => void each((name) => ctx.trash.remove(name))}
        >
          {ctx.t('files.deletePermanently')}
        </Button>
        <span className={styles.spacer} />
        <Button
          disabled={items.length === 0}
          variant="destructive"
          onClick={() => {
            setConfirmEmpty(true);
          }}
        >
          {ctx.t('files.emptyTrash')}
        </Button>
      </div>
      {items.length === 0 ? (
        <p className={styles.empty}>{ctx.t('files.trashEmpty')}</p>
      ) : (
        <div
          role="listbox"
          aria-multiselectable="true"
          aria-label={ctx.t('xdg.Trash')}
          className={styles.list}
        >
          {items.map((item) => (
            <div
              key={item.name}
              role="option"
              tabIndex={0}
              aria-selected={selected.has(item.name)}
              data-testid="file-item"
              data-name={item.name}
              className={cx(styles.row, selected.has(item.name) && styles.selected)}
              onClick={(event) => {
                setSelected((s) => {
                  const next = event.ctrlKey || event.metaKey ? new Set(s) : new Set<string>();
                  if (next.has(item.name)) next.delete(item.name);
                  else next.add(item.name);
                  return next;
                });
              }}
            >
              <Icon
                name={iconForStat(
                  {
                    path: item.originalPath,
                    kind: item.kind,
                    mime:
                      item.kind === 'directory' ? 'inode/directory' : 'application/octet-stream',
                  },
                  ctx.home,
                )}
                size={24}
              />
              <span className={styles.name}>{item.name}</span>
              <span className={styles.dim} title={ctx.t('files.originalLocation')}>
                {item.originalPath}
              </span>
              <span className={styles.dim}>{date.format(item.deletedAt)}</span>
            </div>
          ))}
        </div>
      )}
      <Dialog
        open={confirmEmpty}
        title={ctx.t('files.emptyTrashConfirm')}
        onClose={() => {
          setConfirmEmpty(false);
        }}
        actions={[
          {
            label: ctx.t('common.cancel'),
            onClick: () => {
              setConfirmEmpty(false);
            },
          },
          {
            label: ctx.t('files.emptyTrash'),
            variant: 'destructive',
            onClick: () => {
              setConfirmEmpty(false);
              ctx.trash.empty().catch(() => {
                report(1);
              });
            },
          },
        ]}
      >
        {ctx.t('files.emptyTrashBody')}
      </Dialog>
    </div>
  );
}
