import { expect, it } from 'vitest';
import { createEventBus } from '../events/bus.ts';
import type { KernelEvents } from '../events/kernel-events.ts';
import { createNotificationCenter } from './notification-center.ts';

it('posts, caps at 50, marks read and dismisses', () => {
  const bus = createEventBus<KernelEvents>();
  const posted: string[] = [];
  bus.on('notification:posted', (e) => posted.push(e.id));
  const center = createNotificationCenter({ bus, now: () => 7 });
  const first = center.post({ title: 'first' });
  for (let i = 0; i < 50; i++) center.post({ title: `n${String(i)}` });
  const items = center.store.getState().items;
  expect(items).toHaveLength(50);
  expect(items.some((n) => n.id === first)).toBe(false);
  expect(items[0]).toMatchObject({ title: 'n49', createdAt: 7, read: false });
  expect(posted).toHaveLength(51);
  center.markAllRead();
  expect(center.store.getState().items.every((n) => n.read)).toBe(true);
  center.dismiss(items[0]!.id);
  expect(center.store.getState().items).toHaveLength(49);
  center.clear();
  expect(center.store.getState().items).toEqual([]);
});
