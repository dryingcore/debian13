import type { AppManifest, Kernel } from '@portfolio/kernel';
import { useEffect, useState, type ReactNode } from 'react';
import { createTranslator, detectLocale } from '@portfolio/i18n';
import { bootKernel } from './boot-kernel.ts';
import { DEFAULT_DB_NAME } from './idb.ts';
import { KernelContext } from './kernel-context.ts';
import { parseLaunchParams, type LaunchParams } from './launch-params.ts';
import { reportUnhandledRejections } from './rejections.ts';

const screen = {
  position: 'fixed',
  inset: 0,
  background: '#000',
  color: '#fff',
  display: 'flex',
  flexDirection: 'column',
  alignItems: 'center',
  justifyContent: 'center',
  gap: 12,
  padding: 24,
  textAlign: 'center',
  fontFamily: 'sans-serif',
} as const;

/** Shown when the kernel cannot boot (corrupted or closed storage, …): never a silent black page. */
function BootFailed() {
  const t = createTranslator(detectLocale(navigator.languages));
  const reload = () => {
    window.location.reload();
  };
  return (
    <div role="alert" style={screen}>
      <h1 style={{ fontSize: 20, margin: 0 }}>{t('shell.bootFailed.title')}</h1>
      <p style={{ margin: 0 }}>{t('shell.bootFailed.body')}</p>
      <button type="button" onClick={reload}>
        {t('shell.bootFailed.retry')}
      </button>
      <button
        type="button"
        onClick={() => {
          const request = indexedDB.deleteDatabase(DEFAULT_DB_NAME);
          request.onsuccess = reload;
          request.onerror = reload;
          request.onblocked = reload;
        }}
      >
        {t('shell.bootFailed.reset')}
      </button>
    </div>
  );
}

/** Boots the kernel once and provides it; renders a black screen meanwhile (like a real boot). */
export function KernelProvider({
  manifests,
  boot = bootKernel,
  children,
}: {
  /** Installed programs; injected by the app entry so the platform stays program-agnostic. */
  manifests: readonly AppManifest[];
  /** Boot function (tests inject failures). */
  boot?: typeof bootKernel;
  children: ReactNode;
}) {
  const [state, setState] = useState<{ kernel: Kernel; launchParams: LaunchParams } | null>(null);
  const [failed, setFailed] = useState(false);

  useEffect(() => {
    let cancelled = false;
    const launchParams = parseLaunchParams(window.location.search);
    boot(launchParams, manifests).then(
      (kernel) => {
        if (!cancelled) setState({ kernel, launchParams });
      },
      (error: unknown) => {
        console.error('Kernel boot failed', error);
        if (!cancelled) setFailed(true);
      },
    );
    return () => {
      cancelled = true;
    };
    // The kernel boots once per page load; later manifest identity changes are ignored.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  useEffect(() => {
    if (!state) return;
    const { kernel } = state;
    return reportUnhandledRejections(kernel, () =>
      createTranslator(kernel.settings.get('region', 'locale')),
    );
  }, [state]);

  if (failed) return <BootFailed />;
  if (!state) return <div style={screen} />;
  return <KernelContext value={state}>{children}</KernelContext>;
}
