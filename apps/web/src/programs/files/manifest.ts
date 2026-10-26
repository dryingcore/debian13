import { defineProgram } from '../sdk/index.ts';

export const filesManifest = defineProgram({
  id: 'files',
  nameKey: 'apps.files.name',
  icon: 'system-file-manager',
  category: 'system',
  mimeTypes: ['inode/directory'],
  singleInstance: false,
  pinnedByDefault: true,
  defaultWindow: { width: 900, height: 600, minWidth: 360, minHeight: 300 },
  load: () => import('./FilesApp.tsx'),
});
