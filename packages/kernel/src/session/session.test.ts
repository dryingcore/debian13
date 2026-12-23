import { describe, expect, it, vi } from 'vitest';
import { createEventBus } from '../events/bus.ts';
import type { KernelEvents } from '../events/kernel-events.ts';
import { createSession, initialSessionState } from './session.ts';

describe('initialSessionState', () => {
  it.each([
    [{ bootSkip: true, bootAnimation: 'always', hasBooted: false }, 'desktop'],
    [{ bootSkip: false, bootAnimation: 'always', hasBooted: true }, 'booting'],
    [{ bootSkip: false, bootAnimation: 'never', hasBooted: false }, 'login'],
    [{ bootSkip: false, bootAnimation: 'first-visit', hasBooted: false }, 'booting'],
    [{ bootSkip: false, bootAnimation: 'first-visit', hasBooted: true }, 'login'],
  ] as const)('%o → %s', (input, expected) => {
    expect(initialSessionState(input)).toBe(expected);
  });
});

describe('createSession', () => {
  it('walks the lifecycle and ignores invalid transitions', async () => {
    const bus = createEventBus<KernelEvents>();
    const states: string[] = [];
    bus.on('session:changed', (e) => states.push(e.state));
    const onLogin = vi.fn(() => Promise.resolve());
    const onTerminate = vi.fn();
    const session = createSession({ bus, initial: 'booting', onLogin, onTerminate });
    session.unlock();
    session.finishBoot();
    await session.login();
    session.lock();
    session.unlock();
    session.shutdown();
    session.powerOn();
    session.finishBoot();
    await session.login();
    session.restart();
    expect(states).toEqual([
      'login',
      'desktop',
      'locked',
      'desktop',
      'off',
      'booting',
      'login',
      'desktop',
      'booting',
    ]);
    expect(onLogin).toHaveBeenCalledTimes(2);
    expect(onTerminate).toHaveBeenCalledTimes(2);
    expect(session.store.getState().state).toBe('booting');
  });

  it('reaches the desktop even when persisting the login fails', async () => {
    const session = createSession({
      bus: createEventBus<KernelEvents>(),
      initial: 'login',
      onLogin: () => Promise.reject(new Error('quota')),
      onTerminate: vi.fn(),
    });
    await expect(session.login()).rejects.toThrow('quota');
    expect(session.store.getState().state).toBe('desktop');
  });

  it('logs out back to the login screen', async () => {
    const onTerminate = vi.fn();
    const session = createSession({
      bus: createEventBus<KernelEvents>(),
      initial: 'login',
      onLogin: () => Promise.resolve(),
      onTerminate,
    });
    await session.login();
    session.logout();
    expect(session.store.getState().state).toBe('login');
    expect(onTerminate).toHaveBeenCalledOnce();
  });
});
