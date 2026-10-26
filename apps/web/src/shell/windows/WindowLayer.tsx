import type { Rect } from '@portfolio/kernel';
import { useEffect } from 'react';
import { useKernel, useKernelStore } from '../../platform/hooks.ts';
import type { ProgramManifest } from '../../programs/sdk/index.ts';
import { WindowFrame } from './WindowFrame.tsx';
import styles from './WindowLayer.module.css';

export interface WindowLayerProps {
  programs: readonly ProgramManifest[];
  /** Area available to windows (screen minus panels); kept in sync with the kernel. */
  workArea: Rect;
  forceMaximized?: boolean;
}

export function WindowLayer({ programs, workArea, forceMaximized = false }: WindowLayerProps) {
  const kernel = useKernel();
  const windows = useKernelStore(
    (k) => k.windows.store,
    (s) => s.windows,
  );
  const order = useKernelStore(
    (k) => k.windows.store,
    (s) => s.order,
  );
  const focusedId = useKernelStore(
    (k) => k.windows.store,
    (s) => s.focusedId,
  );

  useEffect(() => {
    kernel.windows.setWorkArea(workArea);
  }, [kernel, workArea]);

  return (
    <div className={styles.layer}>
      {order.map((id, index) => {
        const model = windows[id];
        const manifest = model && programs.find((p) => p.id === model.appId);
        if (!model || !manifest) return null;
        return (
          <WindowFrame
            key={id}
            window={model}
            manifest={manifest}
            focused={focusedId === id}
            zIndex={index + 1}
            forceMaximized={forceMaximized}
          />
        );
      })}
    </div>
  );
}
