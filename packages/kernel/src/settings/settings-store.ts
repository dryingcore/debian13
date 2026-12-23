import * as v from 'valibot';
import { createStore, type StoreApi } from 'zustand/vanilla';
import type { EventBus } from '../events/bus.ts';
import type { KernelEvents } from '../events/kernel-events.ts';
import { parseSettings } from './parse.ts';
import { SETTINGS_SCHEMA, type SettingKey, type Settings, type SettingsGroup } from './schema.ts';

/** Port: where settings are persisted. */
export interface SettingsPort {
  read(): Promise<unknown>;
  write(settings: Settings): Promise<void>;
  clear(): Promise<void>;
}

export function createMemorySettingsPort(initial?: unknown): SettingsPort {
  let value: unknown = initial;
  return {
    read: () => Promise.resolve(value),
    write: (settings) => {
      value = structuredClone(settings);
      return Promise.resolve();
    },
    clear: () => {
      value = undefined;
      return Promise.resolve();
    },
  };
}

export class SettingsValidationError extends Error {
  readonly group: string;
  readonly key: string;

  constructor(group: string, key: string) {
    super(`Invalid value for setting ${group}.${key}`);
    this.name = 'SettingsValidationError';
    this.group = group;
    this.key = key;
  }
}

export interface SettingsStore {
  store: StoreApi<Settings>;
  load(): Promise<void>;
  get<G extends SettingsGroup, K extends SettingKey<G>>(group: G, key: K): Settings[G][K];
  set<G extends SettingsGroup, K extends SettingKey<G>>(
    group: G,
    key: K,
    value: Settings[G][K],
  ): Promise<void>;
  reset(): Promise<void>;
}

export interface SettingsStoreDeps {
  port: SettingsPort;
  bus: EventBus<KernelEvents>;
  defaults: Settings;
}

export function createSettingsStore(deps: SettingsStoreDeps): SettingsStore {
  const store = createStore<Settings>(() => deps.defaults);

  return {
    store,

    async load() {
      store.setState(parseSettings(await deps.port.read(), deps.defaults), true);
    },

    get(group, key) {
      return store.getState()[group][key];
    },

    async set(group, key, value) {
      const schema = (SETTINGS_SCHEMA[group] as Record<string, v.GenericSchema>)[key];
      if (!schema || !v.safeParse(schema, value).success) {
        throw new SettingsValidationError(group, key);
      }
      store.setState((s) => ({ [group]: { ...s[group], [key]: value } }));
      await deps.port.write(store.getState());
      deps.bus.emit('settings:changed', { group, key, value });
    },

    async reset() {
      await deps.port.clear();
      store.setState(deps.defaults, true);
      deps.bus.emit('settings:changed', { group: '*', key: '*', value: null });
    },
  };
}
