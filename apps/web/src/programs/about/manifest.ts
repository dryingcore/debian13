import { defineProgram } from '../sdk/index.ts';

export const aboutManifest = defineProgram({
  id: 'about',
  nameKey: 'apps.about.name',
  icon: 'user-info',
  category: 'portfolio',
  mimeTypes: [],
  singleInstance: true,
  pinnedByDefault: true,
  defaultWindow: { width: 820, height: 640, minWidth: 360, minHeight: 420 },
  load: () => import('./AboutApp.tsx'),
});
