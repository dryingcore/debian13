import { defineProgram } from '../sdk/index.ts';

export const imageViewerManifest = defineProgram({
  id: 'image-viewer',
  nameKey: 'apps.imageViewer.name',
  icon: 'org.gnome.Loupe',
  category: 'utilities',
  mimeTypes: ['image/*'],
  singleInstance: false,
  pinnedByDefault: false,
  defaultWindow: { width: 900, height: 640, minWidth: 320, minHeight: 280 },
  load: () => import('./ImageViewerApp.tsx'),
});
