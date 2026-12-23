import { readFileSync } from 'node:fs';
import { extname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import type { Plugin } from 'vite';
import { buildBaseDisk, type BaseDisk } from './base-disk.ts';
import { loadPortfolio } from './portfolio/load.ts';
import type { Portfolio } from './portfolio/schema.ts';
import { parseProfile, type Profile } from './profile.ts';

const BASE_DISK_ID = 'virtual:base-disk';
const PROFILE_ID = 'virtual:profile';
const PORTFOLIO_ID = 'virtual:portfolio';

const CONTENT_TYPES: Readonly<Record<string, string>> = {
  '.svg': 'image/svg+xml',
  '.png': 'image/png',
  '.jpg': 'image/jpeg',
  '.jpeg': 'image/jpeg',
  '.webp': 'image/webp',
  '.pdf': 'application/pdf',
  '.md': 'text/markdown; charset=utf-8',
};

export interface ContentPluginOptions {
  contentRoot?: string;
  uiAssetsRoot?: string;
}

/**
 * Exposes the portfolio content to the SPA:
 * - `virtual:base-disk` → BaseDiskManifest for the VFS base layer;
 * - `virtual:profile` → Profile plus `avatarUrl`;
 * - `virtual:portfolio` → validated pt/en portfolio with sanitized HTML;
 * - serves (dev) / emits (build) every disk file under `/disk/`.
 */
export function contentPlugin(options: ContentPluginOptions = {}): Plugin {
  const contentRoot = options.contentRoot ?? fileURLToPath(new URL('..', import.meta.url));
  const uiAssetsRoot =
    options.uiAssetsRoot ?? fileURLToPath(new URL('../../ui/assets', import.meta.url));
  let cached: { disk: BaseDisk; profile: Profile; portfolio: Portfolio } | undefined;

  const load = () => {
    if (!cached) {
      const profile = parseProfile(
        JSON.parse(readFileSync(join(contentRoot, 'profile.json'), 'utf8')),
      );
      const portfolio = loadPortfolio(contentRoot);
      const disk = buildBaseDisk({
        profile,
        contentRoot,
        uiAssetsRoot,
        now: Date.now(),
        portfolio,
      });
      cached = { disk, profile, portfolio };
    }
    return cached;
  };

  const avatarUrl = (disk: BaseDisk, profile: Profile) => {
    const entry = disk.manifest.entries[`/home/${profile.username}/.face`];
    return entry?.kind === 'file' && entry.source.type === 'url' ? entry.source.url : '';
  };

  return {
    name: 'portfolio-content',
    resolveId(id) {
      return id === BASE_DISK_ID || id === PROFILE_ID || id === PORTFOLIO_ID ? `\0${id}` : null;
    },
    load(id) {
      if (id === `\0${BASE_DISK_ID}`) {
        return `export default ${JSON.stringify(load().disk.manifest)};`;
      }
      if (id === `\0${PROFILE_ID}`) {
        const { disk, profile } = load();
        return `export default ${JSON.stringify({ ...profile, avatarUrl: avatarUrl(disk, profile) })};`;
      }
      if (id === `\0${PORTFOLIO_ID}`) {
        return `export default ${JSON.stringify(load().portfolio)};`;
      }
      return null;
    },
    configureServer(server) {
      server.middlewares.use((req, res, next) => {
        const file = load().disk.files.find((f) => f.url === req.url);
        if (!file) {
          next();
          return;
        }
        res.setHeader(
          'Content-Type',
          CONTENT_TYPES[extname(file.sourcePath)] ?? 'application/octet-stream',
        );
        res.end(readFileSync(file.sourcePath));
      });
    },
    generateBundle() {
      for (const file of load().disk.files) {
        this.emitFile({
          type: 'asset',
          fileName: file.url.slice(1),
          source: readFileSync(file.sourcePath),
        });
      }
    },
  };
}
