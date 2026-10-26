import * as v from 'valibot';
import { SETTINGS_SCHEMA, type Settings } from './schema.ts';

const isRecord = (value: unknown): value is Record<string, unknown> =>
  typeof value === 'object' && value !== null && !Array.isArray(value);

/**
 * Rebuilds settings from untrusted persisted data. Every invalid or missing key falls
 * back to its default; unknown groups/keys are dropped. Never throws.
 */
export function parseSettings(raw: unknown, defaults: Settings): Settings {
  const source = isRecord(raw) ? raw : {};
  const result: Record<string, Record<string, unknown>> = {};
  for (const [group, keys] of Object.entries(SETTINGS_SCHEMA)) {
    const rawGroup = source[group];
    const persisted = isRecord(rawGroup) ? rawGroup : {};
    const fallback = defaults[group as keyof Settings] as Record<string, unknown>;
    const parsedGroup: Record<string, unknown> = {};
    for (const [key, schema] of Object.entries(keys)) {
      const parsed = v.safeParse(schema as v.GenericSchema, persisted[key]);
      parsedGroup[key] = parsed.success ? parsed.output : fallback[key];
    }
    result[group] = parsedGroup;
  }
  return result as Settings;
}
