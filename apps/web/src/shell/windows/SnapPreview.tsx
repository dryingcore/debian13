import { tiledRect } from '@portfolio/kernel';
import { useKernelStore } from '../../platform/hooks.ts';
import type { SnapTarget } from './useWindowDrag.ts';
import styles from './SnapPreview.module.css';

export function SnapPreview({ target }: { target: NonNullable<SnapTarget> }) {
  const area = useKernelStore(
    (k) => k.windows.store,
    (s) => s.workArea,
  );
  const rect = target === 'maximize' ? area : tiledRect(target, area);
  return (
    <div
      className={styles.preview}
      data-testid="snap-preview"
      style={{ left: rect.x, top: rect.y, width: rect.width, height: rect.height }}
    />
  );
}
