import { defineProgram } from '../sdk/index.ts';

export const projectsManifest = defineProgram({
  id: 'projects',
  nameKey: 'apps.projects.name',
  icon: 'applications-development',
  category: 'portfolio',
  mimeTypes: [],
  singleInstance: true,
  pinnedByDefault: true,
  defaultWindow: { width: 900, height: 640, minWidth: 360, minHeight: 420 },
  load: () => import('./ProjectsApp.tsx'),
});
