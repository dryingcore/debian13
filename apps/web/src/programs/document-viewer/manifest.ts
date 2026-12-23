import { defineProgram } from '../sdk/index.ts';

export const documentViewerManifest = defineProgram({
  id: 'document-viewer',
  nameKey: 'apps.documentViewer.name',
  icon: 'org.gnome.Papers',
  category: 'utilities',
  mimeTypes: ['application/pdf'],
  singleInstance: false,
  pinnedByDefault: false,
  defaultWindow: { width: 820, height: 900, minWidth: 360, minHeight: 400 },
  load: () => import('./DocumentViewerApp.tsx'),
});
