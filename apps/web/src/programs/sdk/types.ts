import type { Locale, TranslationKey, Translator } from '@portfolio/i18n';
import type { AppManifest, ProgramContextBase } from '@portfolio/kernel';
import type { ReactElement } from 'react';

export type FormFactor = 'desktop' | 'mobile';

export type SettingsPageId =
  'appearance' | 'dock' | 'region' | 'accessibility' | 'sound' | 'system' | 'privacy';

/** Everything a program may use. Programs never import the shell, the platform or other programs. */
export interface ProgramContext extends ProgramContextBase {
  t: Translator;
  locale: Locale;
  formFactor: FormFactor;
}

export type ProgramComponent = (props: { ctx: ProgramContext }) => ReactElement | null;

export interface ProgramModule {
  default: ProgramComponent;
}

export type ProgramManifest = Omit<AppManifest<ProgramModule>, 'nameKey'> & {
  nameKey: TranslationKey;
};

export function defineProgram(manifest: ProgramManifest): ProgramManifest {
  return manifest;
}
