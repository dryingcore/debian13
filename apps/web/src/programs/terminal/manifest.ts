import { defineProgram } from '../sdk/index.ts';

export const terminalManifest = defineProgram({
  id: 'terminal',
  nameKey: 'apps.terminal.name',
  icon: 'org.gnome.Console',
  category: 'system',
  mimeTypes: [],
  singleInstance: false,
  pinnedByDefault: true,
  defaultWindow: { width: 760, height: 480, minWidth: 320, minHeight: 200 },
  load: () => import('./TerminalApp.tsx'),
});
