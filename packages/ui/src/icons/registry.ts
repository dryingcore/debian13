/** Every vendored icon (see tooling/vendor/assets.manifest). Symbolic icons keep the `-symbolic` suffix. */
export const ICON_NAMES = [
  // apps
  'system-file-manager',
  'preferences-system',
  'utilities-terminal',
  'org.gnome.TextEditor',
  'web-browser',
  'doom',
  'user-info',
  'org.gnome.Contacts',
  'org.gnome.Loupe',
  'org.gnome.Papers',
  'org.gnome.Console',
  'applications-development',
  // places
  'user-home',
  'user-trash',
  'user-trash-full',
  'user-desktop',
  'folder',
  'folder-documents',
  'folder-pictures',
  'folder-games',
  'folder-projects',
  // mimetypes
  'text-x-generic',
  'text-markdown',
  'application-pdf',
  'image-x-generic',
  'application-x-executable',
  'unknown',
  // symbolic
  'go-previous-symbolic',
  'go-next-symbolic',
  'go-up-symbolic',
  'view-grid-symbolic',
  'view-list-symbolic',
  'view-app-grid-symbolic',
  'view-more-symbolic',
  'system-search-symbolic',
  'open-menu-symbolic',
  'system-shutdown-symbolic',
  'system-reboot-symbolic',
  'system-log-out-symbolic',
  'edit-copy-symbolic',
  'edit-cut-symbolic',
  'edit-paste-symbolic',
  'edit-delete-symbolic',
  'edit-select-all-symbolic',
  'folder-new-symbolic',
  'document-new-symbolic',
  'document-open-symbolic',
  'list-add-symbolic',
  'object-select-symbolic',
  'window-close-symbolic',
  'window-maximize-symbolic',
  'window-minimize-symbolic',
  'window-restore-symbolic',
  'pan-down-symbolic',
  'pan-end-symbolic',
  'pan-start-symbolic',
  'audio-volume-high-symbolic',
  'audio-volume-muted-symbolic',
  'weather-clear-symbolic',
  'weather-clear-night-symbolic',
  'system-lock-screen-symbolic',
  'starred-symbolic',
  'dialog-warning-symbolic',
  'network-wireless-symbolic',
  'battery-full-symbolic',
  'preferences-desktop-locale-symbolic',
  'user-trash-symbolic',
  'folder-symbolic',
  'user-home-symbolic',
] as const;

export type IconName = (typeof ICON_NAMES)[number];

const urls = import.meta.glob<string>('../../assets/icons/**/*.svg', {
  eager: true,
  query: '?url',
  import: 'default',
});

const byName = new Map(
  Object.entries(urls).map(([path, url]) => [path.slice(path.lastIndexOf('/') + 1, -4), url]),
);

export function iconUrl(name: IconName): string {
  return byName.get(name) ?? '';
}

export const isSymbolic = (name: IconName) => name.endsWith('-symbolic');

export function isIconName(value: string): value is IconName {
  return (ICON_NAMES as readonly string[]).includes(value);
}
