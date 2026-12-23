import { Icon, IconButton, isIconName } from '@portfolio/ui';
import { useKernel, useKernelStore, useTranslator } from '../../../platform/hooks.ts';
import { programs } from '../../../programs/catalog/index.ts';
import styles from './ActivitiesOverview.module.css';

const MAX_THUMB_WIDTH = 320;

/** Every open window as a scaled card (icon + title); click focuses, × closes. */
export function WindowThumbnails({ onPick }: { onPick: () => void }) {
  const kernel = useKernel();
  const t = useTranslator();
  const windows = useKernelStore(
    (k) => k.windows.store,
    (s) => s.windows,
  );
  const order = useKernelStore(
    (k) => k.windows.store,
    (s) => s.order,
  );

  if (order.length === 0) return <p className={styles.empty}>{t('shell.overview.noWindows')}</p>;
  return (
    <div className={styles.thumbs}>
      {[...order].reverse().map((id) => {
        const window = windows[id];
        const manifest = window && programs.find((p) => p.id === window.appId);
        if (!window || !manifest) return null;
        const title = window.title === manifest.nameKey ? t(manifest.nameKey) : window.title;
        const scale = Math.min(1, MAX_THUMB_WIDTH / window.bounds.width);
        return (
          <div key={id} className={styles.thumb}>
            <button
              type="button"
              className={styles.thumbCard}
              style={{
                width: window.bounds.width * scale,
                height: Math.max(120, window.bounds.height * scale),
              }}
              aria-label={title}
              data-testid="window-thumbnail"
              onClick={() => {
                kernel.windows.focus(id);
                onPick();
              }}
            >
              {isIconName(manifest.icon) && <Icon name={manifest.icon} size={64} />}
            </button>
            <span className={styles.thumbTitle}>{title}</span>
            <IconButton
              icon="window-close-symbolic"
              label={t('shell.overview.closeWindow', { title })}
              className={styles.thumbClose}
              onClick={() => {
                kernel.closeWindow(id);
              }}
            />
          </div>
        );
      })}
    </div>
  );
}
