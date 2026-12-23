import { defineProgram } from '../sdk/index.ts';

export const contactManifest = defineProgram({
  id: 'contact',
  nameKey: 'apps.contact.name',
  icon: 'org.gnome.Contacts',
  category: 'portfolio',
  mimeTypes: [],
  singleInstance: true,
  pinnedByDefault: false,
  defaultWindow: { width: 480, height: 420, minWidth: 320, minHeight: 320 },
  load: () => import('./ContactApp.tsx'),
});
