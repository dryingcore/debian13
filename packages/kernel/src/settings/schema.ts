import * as v from 'valibot';

export type Locale = 'pt-BR' | 'en';

export const ACCENT_IDS = [
  'debian',
  'blue',
  'teal',
  'green',
  'yellow',
  'orange',
  'purple',
  'pink',
  'slate',
] as const;
export type AccentId = (typeof ACCENT_IDS)[number];

/** One schema per key, so persisted data can be recovered key by key. */
export const SETTINGS_SCHEMA = {
  appearance: {
    theme: v.picklist(['light', 'dark', 'auto']),
    accent: v.picklist(ACCENT_IDS),
    /** `builtin:<id>` or an absolute VFS path. */
    wallpaper: v.pipe(v.string(), v.minLength(1)),
  },
  dock: {
    size: v.picklist(['small', 'medium', 'large']),
    intellihide: v.boolean(),
    /** `null` = use each manifest's `pinnedByDefault`. */
    pinned: v.nullable(v.array(v.string())),
  },
  region: {
    locale: v.picklist(['pt-BR', 'en']),
  },
  accessibility: {
    reduceMotion: v.picklist(['system', 'on', 'off']),
    largeText: v.boolean(),
  },
  sound: {
    volume: v.pipe(v.number(), v.integer(), v.minValue(0), v.maxValue(100)),
    muted: v.boolean(),
  },
  system: {
    bootAnimation: v.picklist(['first-visit', 'always', 'never']),
    hasBooted: v.boolean(),
    /** "Sobre mim" was opened automatically once (first visit). */
    welcomeShown: v.boolean(),
  },
} as const;

type Schema = typeof SETTINGS_SCHEMA;

export type Settings = {
  [G in keyof Schema]: {
    [K in keyof Schema[G]]: Schema[G][K] extends v.GenericSchema
      ? v.InferOutput<Schema[G][K]>
      : never;
  };
};
export type SettingsGroup = keyof Settings;
export type SettingKey<G extends SettingsGroup> = keyof Settings[G] & string;

export function defaultSettings(locale: Locale): Settings {
  return {
    appearance: { theme: 'auto', accent: 'debian', wallpaper: 'builtin:ceratopsian' },
    dock: { size: 'medium', intellihide: false, pinned: null },
    region: { locale },
    accessibility: { reduceMotion: 'system', largeText: false },
    sound: { volume: 70, muted: false },
    system: { bootAnimation: 'first-visit', hasBooted: false, welcomeShown: false },
  };
}
