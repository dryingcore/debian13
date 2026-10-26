import type { AppManifest, Kernel } from '@portfolio/kernel';
import { useEffect, useState, type ReactNode } from 'react';
import { createTranslator } from '@portfolio/i18n';
import { bootKernel } from './boot-kernel.ts';
import { KernelContext } from './kernel-context.ts';
import { parseLaunchParams, type LaunchParams } from './launch-params.ts';
import { reportUnhandledRejections } from './rejections.ts';

/** Boots the kernel once and provides it; renders a black screen meanwhile (like a real boot). */
export function KernelProvider({
  manifests,
  children,
}: {
  /** Installed programs; injected by the app entry so the platform stays program-agnostic. */
  manifests: readonly AppManifest[];
  children: ReactNode;
}) {
  const [state, setState] = useState<{ kernel: Kernel; launchParams: LaunchParams } | null>(null);

  useEffect(() => {
    let cancelled = false;
    const launchParams = parseLaunchParams(window.location.search);
    void bootKernel(launchParams, manifests).then((kernel) => {
      if (!cancelled) setState({ kernel, launchParams });
    });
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

  if (!state) return <div style={{ position: 'fixed', inset: 0, background: '#000' }} />;
  return <KernelContext value={state}>{children}</KernelContext>;
}
