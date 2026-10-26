import type { AppManifest } from './registry/types.ts';

/** Test helper: a minimal manifest. */
export function testManifest(id: string, overrides: Partial<AppManifest> = {}): AppManifest {
  return {
    id,
    nameKey: `apps.${id}.name`,
    icon: id,
    category: 'system',
    mimeTypes: [],
    singleInstance: false,
    pinnedByDefault: false,
    defaultWindow: { width: 400, height: 300, minWidth: 200, minHeight: 150 },
    load: () => Promise.resolve({}),
    ...overrides,
  };
}
