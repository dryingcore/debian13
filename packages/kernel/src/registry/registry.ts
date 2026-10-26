import type { AppManifest, AppRegistry } from './types.ts';

function mimeMatches(pattern: string, mime: string): boolean {
  if (pattern.endsWith('/*')) return mime.startsWith(pattern.slice(0, -1));
  return pattern === mime;
}

export function createAppRegistry(manifests: readonly AppManifest[]): AppRegistry {
  const byId = new Map<string, AppManifest>();
  for (const manifest of manifests) {
    if (byId.has(manifest.id)) throw new Error(`Duplicated app id: ${manifest.id}`);
    byId.set(manifest.id, manifest);
  }
  const ordered = [...manifests];
  const appsForMime = (mime: string) =>
    ordered.filter((m) => m.mimeTypes.some((pattern) => mimeMatches(pattern, mime)));

  return {
    get: (id) => byId.get(id),
    list: () => ordered,
    appsForMime,
    defaultAppForMime: (mime) => appsForMime(mime)[0],
  };
}
