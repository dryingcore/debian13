import { createStore, type StoreApi } from 'zustand/vanilla';
import type { EventBus } from '../events/bus.ts';
import type { KernelEvents } from '../events/kernel-events.ts';

export interface Notification {
  id: string;
  title: string;
  body?: string;
  icon?: string;
  appId?: string;
  createdAt: number;
  read: boolean;
  action?: { label: string; run: () => void };
}

export type NotificationInput = Omit<Notification, 'id' | 'createdAt' | 'read'>;

export interface NotificationCenter {
  /** Newest first. */
  store: StoreApi<{ items: readonly Notification[] }>;
  post(notification: NotificationInput): string;
  dismiss(id: string): void;
  markAllRead(): void;
  clear(): void;
}

export const MAX_NOTIFICATIONS = 50;

export function createNotificationCenter(deps: {
  bus: EventBus<KernelEvents>;
  now?: () => number;
}): NotificationCenter {
  const now = deps.now ?? Date.now;
  let counter = 0;
  const store = createStore<{ items: readonly Notification[] }>(() => ({ items: [] }));

  return {
    store,
    post(input) {
      const id = `n${String(++counter)}`;
      const item: Notification = { ...input, id, createdAt: now(), read: false };
      store.setState((s) => ({ items: [item, ...s.items].slice(0, MAX_NOTIFICATIONS) }));
      deps.bus.emit('notification:posted', { id });
      return id;
    },
    dismiss(id) {
      store.setState((s) => ({ items: s.items.filter((n) => n.id !== id) }));
    },
    markAllRead() {
      store.setState((s) => ({ items: s.items.map((n) => ({ ...n, read: true })) }));
    },
    clear() {
      store.setState({ items: [] });
    },
  };
}
