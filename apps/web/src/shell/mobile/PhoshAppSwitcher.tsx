import { Icon, IconButton, isIconName } from '@portfolio/ui';
import { useRef, type PointerEvent } from 'react';
import { useKernel, useKernelStore, useTranslator } from '../../platform/hooks.ts';
import { programs } from '../../programs/catalog/index.ts';
import styles from './Phosh.module.css';

const CLOSE_SWIPE_PX = 100;

function Card({ windowId, onPicked }: { windowId: string; onPicked: () => void }) {
  const kernel = useKernel();
  const t = useTranslator();
  const window = useKernelStore(
    (k) => k.windows.store,
    (s) => s.windows[windowId],
  );
  const drag = useRef<{ y: number; element: HTMLElement } | null>(null);
  const manifest = window && programs.find((p) => p.id === window.appId);
  if (!window || !manifest) return null;
  const title = window.title === manifest.nameKey ? t(manifest.nameKey) : window.title;

  return (
    <div className={styles.card} data-testid={`phosh-card-${windowId}`}>
      <button
        type="button"
        className={styles.cardBody}
        aria-label={title}
        onPointerDown={(event: PointerEvent<HTMLButtonElement>) => {
          event.currentTarget.setPointerCapture(event.pointerId);
          drag.current = { y: event.clientY, element: event.currentTarget };
        }}
        onPointerMove={(event) => {
          const state = drag.current;
          if (state)
            state.element.style.transform = `translateY(${String(Math.min(0, event.clientY - state.y))}px)`;
        }}
        onPointerUp={(event) => {
          const state = drag.current;
          drag.current = null;
          if (!state) return;
          state.element.style.transform = '';
          const dy = event.clientY - state.y;
          if (dy < -CLOSE_SWIPE_PX) kernel.closeWindow(windowId);
          else if (Math.abs(dy) < 10) {
            kernel.windows.focus(windowId);
            onPicked();
          }
        }}
      >
        {isIconName(manifest.icon) && <Icon name={manifest.icon} size={72} />}
      </button>
      <span className={styles.cardTitle}>{title}</span>
      <IconButton
        icon="window-close-symbolic"
        label={t('shell.overview.closeWindow', { title })}
        className={styles.cardClose}
        onClick={() => {
          kernel.closeWindow(windowId);
        }}
      />
    </div>
  );
}

export function PhoshAppSwitcher({ onClose }: { onClose: () => void }) {
  const t = useTranslator();
  const order = useKernelStore(
    (k) => k.windows.store,
    (s) => s.order,
  );
  return (
    <div
      className={styles.switcher}
      role="dialog"
      aria-label={t('shell.phosh.switcher')}
      data-testid="phosh-switcher"
      onClick={(event) => {
        if (event.target === event.currentTarget) onClose();
      }}
    >
      {order.length === 0 ? (
        <p className={styles.switcherEmpty}>{t('shell.phosh.noOpenApps')}</p>
      ) : (
        <div className={styles.cards}>
          {[...order].reverse().map((id) => (
            <Card key={id} windowId={id} onPicked={onClose} />
          ))}
        </div>
      )}
    </div>
  );
}
