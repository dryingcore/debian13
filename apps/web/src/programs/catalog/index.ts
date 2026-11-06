import { aboutManifest } from '../about/manifest.ts';
import { contactManifest } from '../contact/manifest.ts';
import { documentViewerManifest } from '../document-viewer/manifest.ts';
import { filesManifest } from '../files/manifest.ts';
import { imageViewerManifest } from '../image-viewer/manifest.ts';
import { projectsManifest } from '../projects/manifest.ts';
import type { ProgramManifest } from '../sdk/index.ts';
import { settingsManifest } from '../settings/manifest.ts';
import { terminalManifest } from '../terminal/manifest.ts';
import { textEditorManifest } from '../text-editor/manifest.ts';

/** Installed programs, in registry order (first app for a MIME type is its default). */
export const programs: readonly ProgramManifest[] = [
  filesManifest,
  aboutManifest,
  projectsManifest,
  terminalManifest,
  textEditorManifest,
  imageViewerManifest,
  documentViewerManifest,
  contactManifest,
  settingsManifest,
];
