import { ToastStack, isIconName, type ToastItem } from '@portfolio/ui';
import { useEffect, useState } from 'react';
import { useKernel, useTranslator } from '../../platform/hooks.ts';

const TOAST_MS = 5000;

/** Shows each new notification as a banner for a few seconds (it stays in the calendar list). */
export function NotificationToasts() {
  const kernel = useKernel();
  const t = useTranslator();
  const [toasts, setToasts] = useState<ToastItem[]>([]);

  useEffect(() => {
    const timers = new Set<ReturnType<typeof setTimeout>>();
    const off = kernel.bus.on('notification:posted', ({ id }) => {
      const item = kernel.notifications.store.getState().items.find((n) => n.id === id);
      if (!item) return;
      const toast: ToastItem = { id, title: item.title };
      if (item.body) toast.body = item.body;
      if (item.icon && isIconName(item.icon)) toast.icon = item.icon;
      setToasts((list) => [...list, toast]);
      const timer = setTimeout(() => {
        timers.delete(timer);
        setToasts((list) => list.filter((x) => x.id !== id));
      }, TOAST_MS);
      timers.add(timer);
    });
    return () => {
      off();
      for (const timer of timers) clearTimeout(timer);
    };
  }, [kernel]);

  return (
    <ToastStack
      items={toasts}
      dismissLabel={t('shell.notifications.dismiss')}
      onDismiss={(id) => {
        setToasts((list) => list.filter((x) => x.id !== id));
      }}
    />
  );
}
