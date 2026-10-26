import { describe, expect, it } from 'vitest';
import { createAppRegistry } from './registry.ts';
import type { AppManifest } from './types.ts';

const manifest = (id: string, mimeTypes: string[]): AppManifest => ({
  id,
  nameKey: `apps.${id}.name`,
  icon: id,
  category: 'utilities',
  mimeTypes,
  singleInstance: false,
  pinnedByDefault: false,
  defaultWindow: { width: 400, height: 300, minWidth: 200, minHeight: 150 },
  load: () => Promise.resolve({}),
});

describe('createAppRegistry', () => {
  it('rejects duplicated ids', () => {
    expect(() => createAppRegistry([manifest('a', []), manifest('a', [])])).toThrow(/a/);
  });

  it('matches wildcard mime types', () => {
    const registry = createAppRegistry([manifest('images', ['image/*'])]);
    expect(registry.appsForMime('image/png').map((m) => m.id)).toEqual(['images']);
    expect(registry.appsForMime('text/plain')).toEqual([]);
  });

  it('uses registration order for the default app', () => {
    const registry = createAppRegistry([
      manifest('editor', ['text/plain']),
      manifest('viewer', ['text/*']),
    ]);
    expect(registry.defaultAppForMime('text/plain')?.id).toBe('editor');
    expect(registry.get('viewer')?.id).toBe('viewer');
    expect(registry.list()).toHaveLength(2);
  });
});
