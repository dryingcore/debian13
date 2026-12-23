import { Suspense, use, useMemo } from 'react';
import { useFormFactor } from '../../platform/form-factor.ts';
import { useKernel, useKernelStore, useSettings, useTranslator } from '../../platform/hooks.ts';
import type { ProgramContext, ProgramManifest } from '../../programs/sdk/index.ts';
import { loadProgram } from './load-program.ts';
import { buildProgramContext } from './program-context.ts';
import { ProgramErrorBoundary } from './ProgramErrorBoundary.tsx';
import styles from './ProgramHost.module.css';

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
  // Single-instance apps get new args when launched again while running.
  const args = useKernelStore(
    (k) => k.processes.store,
    (s) => s.processes[pid]?.args,
  );
  const ctx = useMemo(
    () => buildProgramContext(kernel, { windowId, pid, appId: manifest.id }, t, locale, formFactor),
    // eslint-disable-next-line react-hooks/exhaustive-deps -- args is read inside from the store
    [kernel, windowId, pid, manifest.id, t, locale, formFactor, args],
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
