import {
  createBaseLayer,
  createKernel,
  createMemorySettingsPort,
  createMemoryStore,
  type AppManifest,
  type Kernel,
} from '@portfolio/kernel';
import type { ReactNode } from 'react';
import { KernelContext } from '../platform/kernel-context.ts';
import type { LaunchParams } from '../platform/launch-params.ts';

const dir = { kind: 'directory', mtime: 0 } as const;

/** Test helper: a kernel with an in-memory disk containing /home/ana. */
export function createTestKernel(manifests: readonly AppManifest[]): Promise<Kernel> {
  return createKernel({
    manifests,
    baseLayer: createBaseLayer(
      { version: 'test', entries: { '/': dir, '/home': dir, '/home/ana': dir } },
      () => Promise.reject(new Error('no fetch')),
    ),
    writableStore: createMemoryStore(),
    settingsPort: createMemorySettingsPort(),
    user: { username: 'ana', displayName: 'Ana', hostname: 'debian', avatarUrl: '' },
    locale: 'pt-BR',
    workArea: { x: 0, y: 32, width: 1280, height: 688 },
    launch: { bootSkip: true },
  });
}

export function withKernel(
  kernel: Kernel,
  children: ReactNode,
  launchParams: LaunchParams = { bootSkip: true },
) {
  return <KernelContext value={{ kernel, launchParams }}>{children}</KernelContext>;
}
