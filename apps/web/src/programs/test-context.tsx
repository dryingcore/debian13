import { createTranslator, type Locale } from '@portfolio/i18n';
import { buildProgramContext } from '../shell/windows/program-context.ts';
import { createTestKernel } from '../test/test-kernel.tsx';
import type { ProgramContext, ProgramManifest } from './sdk/index.ts';

/** Test helper: launches `manifest` in a memory kernel and returns its ProgramContext. */
export async function launchForTest(
  manifest: ProgramManifest,
  locale: Locale = 'pt-BR',
  args = {},
  others: readonly ProgramManifest[] = [],
) {
  const kernel = await createTestKernel([manifest, ...others]);
  const { pid, windowId } = await kernel.launch(manifest.id, args);
  const contextFor = (l: Locale): ProgramContext =>
    buildProgramContext(
      kernel,
      { windowId, pid, appId: manifest.id },
      createTranslator(l),
      l,
      'desktop',
    );
  return { kernel, ctx: contextFor(locale), contextFor };
}
