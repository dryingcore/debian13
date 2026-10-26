import { createStore, type StoreApi } from 'zustand/vanilla';
import type { EventBus } from '../events/bus.ts';
import type { KernelEvents } from '../events/kernel-events.ts';
import type { SessionState } from './types.ts';

export type BootAnimation = 'first-visit' | 'always' | 'never';

export function initialSessionState(input: {
  bootSkip: boolean;
  bootAnimation: BootAnimation;
  hasBooted: boolean;
}): SessionState {
  if (input.bootSkip) return 'desktop';
  if (input.bootAnimation === 'always') return 'booting';
  if (input.bootAnimation === 'never') return 'login';
  return input.hasBooted ? 'login' : 'booting';
}

export interface Session {
  store: StoreApi<{ state: SessionState }>;
  finishBoot: () => void;
  login: () => Promise<void>;
  lock: () => void;
  unlock: () => void;
  logout: () => void;
  shutdown: () => void;
  powerOn: () => void;
  restart: () => void;
}

export interface SessionDeps {
  bus: EventBus<KernelEvents>;
  initial: SessionState;
  /** Runs before entering the desktop (persists `system.hasBooted`). */
  onLogin: () => Promise<void>;
  /** Ends every process (logout, shutdown, restart). */
  onTerminate: () => void;
}

export function createSession(deps: SessionDeps): Session {
  const store = createStore<{ state: SessionState }>(() => ({ state: deps.initial }));
  const current = () => store.getState().state;
  const go = (state: SessionState) => {
    store.setState({ state });
    deps.bus.emit('session:changed', { state });
  };
  const when = (allowed: readonly SessionState[], action: () => void) => {
    if (allowed.includes(current())) action();
  };

  return {
    store,
    finishBoot: () => {
      when(['booting'], () => {
        go('login');
      });
    },
    login: async () => {
      if (current() !== 'login') return;
      await deps.onLogin();
      go('desktop');
    },
    lock: () => {
      when(['desktop'], () => {
        go('locked');
      });
    },
    unlock: () => {
      when(['locked'], () => {
        go('desktop');
      });
    },
    logout: () => {
      when(['desktop', 'locked'], () => {
        deps.onTerminate();
        go('login');
      });
    },
    shutdown: () => {
      when(['booting', 'login', 'desktop', 'locked'], () => {
        deps.onTerminate();
        go('off');
      });
    },
    powerOn: () => {
      when(['off'], () => {
        go('booting');
      });
    },
    restart: () => {
      when(['booting', 'login', 'desktop', 'locked'], () => {
        deps.onTerminate();
        go('booting');
      });
    },
  };
}
