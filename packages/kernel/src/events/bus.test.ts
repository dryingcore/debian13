import { describe, expect, it, vi } from 'vitest';
import { createEventBus } from './bus.ts';

type Events = { ping: { n: number }; other: { s: string } };

describe('createEventBus', () => {
  it('delivers payloads to handlers of the same type', () => {
    const bus = createEventBus<Events>();
    const got: number[] = [];
    bus.on('ping', (p) => got.push(p.n));
    bus.emit('ping', { n: 1 });
    bus.emit('other', { s: 'x' });
    expect(got).toEqual([1]);
  });

  it('returns an unsubscribe function', () => {
    const bus = createEventBus<Events>();
    const handler = vi.fn();
    const off = bus.on('ping', handler);
    off();
    bus.emit('ping', { n: 1 });
    expect(handler).not.toHaveBeenCalled();
  });

  it('keeps notifying other handlers when one throws', () => {
    const onHandlerError = vi.fn();
    const bus = createEventBus<Events>({ onHandlerError });
    const second = vi.fn();
    bus.on('ping', () => {
      throw new Error('boom');
    });
    bus.on('ping', second);
    bus.emit('ping', { n: 2 });
    expect(second).toHaveBeenCalledWith({ n: 2 });
    expect(onHandlerError).toHaveBeenCalledWith(expect.objectContaining({ message: 'boom' }));
  });
});
