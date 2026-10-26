import { filesManifest } from '../files/manifest.ts';
import type { ProgramManifest } from '../sdk/index.ts';

/** Installed programs, in registry order (first app for a MIME type is its default). */
export const programs: readonly ProgramManifest[] = [filesManifest];
