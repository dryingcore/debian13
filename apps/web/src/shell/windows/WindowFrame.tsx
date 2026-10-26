import { cx, Icon, IconButton } from '@portfolio/ui';
import type { WindowModel } from '@portfolio/kernel';
import { useRef } from 'react';
import { useKernel, useTranslator } from '../../platform/hooks.ts';
import type { ProgramManifest } from '../../programs/sdk/index.ts';
import { ProgramHost } from './ProgramHost.tsx';
import { RESIZE_EDGES } from './resize.ts';
import { SnapPreview } from './SnapPreview.tsx';
import { useWindowDrag } from './useWindowDrag.ts';
import { useWindowResize } from './useWindowResize.ts';
import styles from './WindowFrame.module.css';
import { isIconName } from '@portfolio/ui';

export interface WindowFrameProps {
  window: WindowModel;
  manifest: ProgramManifest;
  focused: boolean;
  zIndex: number;
  /** Mobile: always full work area, no chrome to drag or resize. */
  forceMaximized?: boolean;
}

export function WindowFrame({
  window: model,
  manifest,
  focused,
  zIndex,
  forceMaximized = false,
}: WindowFrameProps) {
  const kernel = useKernel();
  const t = useTranslator();
  const ref = useRef<HTMLElement>(null);
  const { snap, handlers } = useWindowDrag(model.id, ref);
  const resizeHandlers = useWindowResize(model.id, ref);
  const title = model.title === manifest.nameKey ? t(manifest.nameKey) : model.title;
  const maximized = forceMaximized || model.state !== 'normal';
  const bounds = forceMaximized ? kernel.windows.store.getState().workArea : model.bounds;

  return (
    <>
      <section
        ref={ref}
        role="dialog"
        aria-label={title}
        data-window-id={model.id}
        data-app-id={model.appId}
        data-state={model.state}
        data-focused={focused}
        className={cx(
          styles.frame,
          maximized && styles.maximized,
          model.state === 'minimized' && styles.minimized,
        )}
        style={{
          left: bounds.x,
          top: bounds.y,
          width: bounds.width,
          height: bounds.height,
          zIndex,
        }}
        onPointerDownCapture={() => {
          if (!focused) kernel.windows.focus(model.id);
        }}
      >
        <header
          className={styles.header}
          {...(forceMaximized ? {} : handlers)}
          onDoubleClick={(event) => {
            if (!forceMaximized && !(event.target as HTMLElement).closest('button'))
              kernel.windows.toggleMaximize(model.id);
          }}
        >
          <span className={styles.appIcon}>
            {isIconName(manifest.icon) && <Icon name={manifest.icon} size={20} />}
          </span>
          <h2 className={styles.title}>{title}</h2>
          <div className={styles.controls}>
            {!forceMaximized && (
              <>
                <IconButton
                  icon="window-minimize-symbolic"
                  label={t('shell.window.minimize')}
                  className={styles.control}
                  onClick={() => {
                    kernel.windows.minimize(model.id);
                  }}
                />
                <IconButton
                  icon={
                    model.state === 'normal'
                      ? 'window-maximize-symbolic'
                      : 'window-restore-symbolic'
                  }
                  label={
                    model.state === 'normal'
                      ? t('shell.window.maximize')
                      : t('shell.window.restore')
                  }
                  className={styles.control}
                  onClick={() => {
                    kernel.windows.toggleMaximize(model.id);
                  }}
                />
              </>
            )}
            <IconButton
              icon="window-close-symbolic"
              label={t('shell.window.close')}
              className={styles.control}
              onClick={() => {
                kernel.closeWindow(model.id);
              }}
            />
          </div>
        </header>
        <div className={styles.content}>
          <ProgramHost manifest={manifest} windowId={model.id} pid={model.pid} title={title} />
        </div>
        {!maximized &&
          RESIZE_EDGES.map((edge) => (
            <div key={edge} className={styles.handle} data-edge={edge} {...resizeHandlers(edge)} />
          ))}
      </section>
      {snap && <SnapPreview target={snap} />}
    </>
  );
}
