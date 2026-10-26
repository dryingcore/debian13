import { defineProgram } from '../sdk/index.ts';

export const settingsManifest = defineProgram({
  id: 'settings',
  nameKey: 'apps.settings.name',
  icon: 'preferences-system',
  category: 'system',
  mimeTypes: [],
  singleInstance: true,
  pinnedByDefault: true,
  defaultWindow: { width: 960, height: 640, minWidth: 360, minHeight: 400 },
  load: () => import('./SettingsApp.tsx'),
});
