import { Suspense, use, useMemo } from 'react';
import { useFormFactor } from '../../platform/form-factor.ts';
import { useKernel, useSettings, useTranslator } from '../../platform/hooks.ts';
import type { ProgramContext, ProgramManifest, ProgramModule } from '../../programs/sdk/index.ts';
import { buildProgramContext } from './program-context.ts';
import { ProgramErrorBoundary } from './ProgramErrorBoundary.tsx';
import styles from './ProgramHost.module.css';

const modules = new WeakMap<ProgramManifest, Promise<ProgramModule>>();

/** Loads each program's code once (dynamic import), shared by all its windows. */
function loadProgram(manifest: ProgramManifest): Promise<ProgramModule> {
  let pending = modules.get(manifest);
  if (!pending) {
    pending = manifest.load();
    modules.set(manifest, pending);
  }
  return pending;
}

function LoadedProgram({ manifest, ctx }: { manifest: ProgramManifest; ctx: ProgramContext }) {
  const { default: Program } = use(loadProgram(manifest));
  return <Program ctx={ctx} />;
}

export function ProgramHost(props: {
  manifest: ProgramManifest;
  windowId: string;
  pid: number;
  title: string;
}) {
  const { manifest, windowId, pid, title } = props;
  const kernel = useKernel();
  const t = useTranslator();
  const locale = useSettings('region', 'locale');
  const formFactor = useFormFactor();
  const ctx = useMemo(
    () => buildProgramContext(kernel, { windowId, pid, appId: manifest.id }, t, locale, formFactor),
    [kernel, windowId, pid, manifest.id, t, locale, formFactor],
  );

  return (
    <ProgramErrorBoundary
      title={t('shell.window.crashed', { name: title })}
      body={t('shell.window.crashedBody')}
      closeLabel={t('shell.window.crashClose')}
      restartLabel={t('shell.window.crashRestart')}
      onClose={() => {
        kernel.closeWindow(windowId);
      }}
    >
      <Suspense
        fallback={
          <div className={styles.loading} role="status" aria-label={t('shell.window.loading')} />
        }
      >
        <LoadedProgram manifest={manifest} ctx={ctx} />
      </Suspense>
    </ProgramErrorBoundary>
  );
}
