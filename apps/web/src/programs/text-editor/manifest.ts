import { defineProgram } from '../sdk/index.ts';

export const textEditorManifest = defineProgram({
  id: 'text-editor',
  nameKey: 'apps.textEditor.name',
  icon: 'org.gnome.TextEditor',
  category: 'utilities',
  mimeTypes: ['text/plain', 'text/markdown', 'application/json'],
  singleInstance: false,
  pinnedByDefault: false,
  defaultWindow: { width: 900, height: 640, minWidth: 360, minHeight: 300 },
  load: () => import('./TextEditorApp.tsx'),
});
