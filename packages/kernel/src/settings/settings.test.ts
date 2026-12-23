import { beforeEach, describe, expect, it } from 'vitest';
import { createEventBus } from '../events/bus.ts';
import type { KernelEvents } from '../events/kernel-events.ts';
import { parseSettings } from './parse.ts';
import { defaultSettings } from './schema.ts';
import {
  SettingsValidationError,
  createMemorySettingsPort,
  createSettingsStore,
  type SettingsPort,
  type SettingsStore,
} from './settings-store.ts';

describe('parseSettings', () => {
  const d = defaultSettings('pt-BR');

  it('falls back to defaults for non-objects', () => {
    expect(parseSettings(null, d)).toEqual(d);
    expect(parseSettings('lixo', d)).toEqual(d);
    expect(parseSettings([1, 2], d)).toEqual(d);
  });

  it('recovers each invalid key independently and ignores unknown ones', () => {
    const parsed = parseSettings(
      {
        appearance: { theme: 'neon', accent: 'teal' },
        sound: { volume: 900 },
        dock: 'oops',
        legacy: { x: 1 },
      },
      d,
    );
    expect(parsed.appearance.theme).toBe('auto');
    expect(parsed.appearance.accent).toBe('teal');
    expect(parsed.sound.volume).toBe(70);
    expect(parsed.dock).toEqual(d.dock);
    expect(parsed).not.toHaveProperty('legacy');
  });

  it('uses the given locale as the region default', () => {
    expect(defaultSettings('en').region.locale).toBe('en');
    expect(d.system).toEqual({
      bootAnimation: 'first-visit',
      hasBooted: false,
      welcomeShown: false,
    });
    expect(parseSettings({ system: { welcomeShown: 'x' } }, d).system.welcomeShown).toBe(false);
  });
});

describe('createSettingsStore', () => {
  let port: SettingsPort;
  let settings: SettingsStore;
  let events: Array<{ group: string; key: string; value: unknown }>;

  beforeEach(async () => {
    const bus = createEventBus<KernelEvents>();
    events = [];
    bus.on('settings:changed', (e) => events.push(e));
    port = createMemorySettingsPort({ appearance: { accent: 'green' } });
    settings = createSettingsStore({ port, bus, defaults: defaultSettings('pt-BR') });
    await settings.load();
  });

  it('loads persisted values over defaults', () => {
    expect(settings.get('appearance', 'accent')).toBe('green');
    expect(settings.get('appearance', 'theme')).toBe('auto');
  });

  it('validates, persists and emits on set', async () => {
    await expect(settings.set('sound', 'volume', 101)).rejects.toBeInstanceOf(
      SettingsValidationError,
    );
    await settings.set('appearance', 'theme', 'dark');
    expect(settings.store.getState().appearance.theme).toBe('dark');
    expect(await port.read()).toMatchObject({ appearance: { theme: 'dark', accent: 'green' } });
    expect(events).toContainEqual({ group: 'appearance', key: 'theme', value: 'dark' });
  });

  it('resets to defaults and clears the port', async () => {
    await settings.set('appearance', 'theme', 'dark');
    await settings.reset();
    expect(settings.get('appearance', 'theme')).toBe('auto');
    expect(settings.get('appearance', 'accent')).toBe('debian');
    expect(await port.read()).toBeUndefined();
  });
});
