import type { Translator } from '@portfolio/i18n';
import { desktopEntryName, parseDesktopEntry, type Kernel, type Stat } from '@portfolio/kernel';
import { isIconName, type IconName } from '@portfolio/ui';
import { iconForStat, TRASH_FILES_DIR, xdgDisplayName } from '../../../programs/sdk/index.ts';

export interface DesktopItem {
  /** Layout key: `home`, `trash` or the file name in ~/Desktop. */
  key: string;
  label: string;
  icon: IconName;
  /** VFS path for real files (can be dragged to the trash). */
  path?: string;
  open: () => Promise<unknown>;
}

/** Fixed Home/Trash icons plus one icon per entry of ~/Desktop. */
export async function buildDesktopItems(
  kernel: Kernel,
  entries: readonly Stat[],
  trashFull: boolean,
  t: Translator,
  locale: string,
): Promise<DesktopItem[]> {
  const trashDir = `${kernel.home}/${TRASH_FILES_DIR}`;
  const items: DesktopItem[] = [
    {
      key: 'home',
      label: xdgDisplayName(kernel.home, kernel.home, t),
      icon: 'user-home',
      open: () => kernel.openPath(kernel.home),
    },
    {
      key: 'trash',
      label: xdgDisplayName(trashDir, kernel.home, t),
      icon: trashFull ? 'user-trash-full' : 'user-trash',
      open: async () => {
        await kernel.fs.mkdir(trashDir, { recursive: true });
        return kernel.openPath(trashDir);
      },
    },
  ];
  for (const stat of entries) {
    if (stat.mime === 'application/x-desktop') {
      try {
        const entry = parseDesktopEntry(await kernel.fs.readText(stat.path));
        const url = entry.url?.startsWith('file://')
          ? decodeURI(entry.url.slice('file://'.length))
          : undefined;
        const app = entry.exec?.startsWith('app:') ? entry.exec.slice('app:'.length) : undefined;
        items.push({
          key: stat.name,
          label: desktopEntryName(entry, locale),
          icon: isIconName(entry.icon) ? entry.icon : 'application-x-executable',
          path: stat.path,
          open: () => (url ? kernel.openPath(url) : app ? kernel.launch(app) : Promise.resolve()),
        });
        continue;
      } catch {
        // Malformed launcher: show it as a plain file.
      }
    }
    items.push({
      key: stat.name,
      label: stat.name,
      icon: iconForStat(stat, kernel.home),
      path: stat.path,
      open: () => kernel.openPath(stat.path),
    });
  }
  return items;
}
