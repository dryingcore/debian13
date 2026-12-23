import { describe, expect, it } from 'vitest';
import { createKernel, type KernelDeps } from './kernel.ts';
import { createMemorySettingsPort } from './settings/settings-store.ts';
import { testManifest } from './test-manifests.ts';
import { createBaseLayer } from './vfs/base-layer.ts';
import { createMemoryStore } from './vfs/memory-store.ts';

const dir = { kind: 'directory', mtime: 0 } as const;

function deps(overrides: Partial<KernelDeps> = {}): KernelDeps {
  return {
    manifests: [
      testManifest('files', { mimeTypes: ['inode/directory'] }),
      testManifest('settings', { singleInstance: true }),
      testManifest('editor', { mimeTypes: ['text/markdown', 'text/*'] }),
    ],
    baseLayer: createBaseLayer(
      {
        version: 't',
        entries: {
          '/': dir,
          '/home': dir,
          '/home/ana': dir,
          '/home/ana/Documents': dir,
          '/home/ana/a.md': {
            kind: 'file',
            mtime: 0,
            size: 1,
            source: { type: 'inline', text: 'a' },
          },
          '/home/ana/x.bin': {
            kind: 'file',
            mtime: 0,
            size: 1,
            source: { type: 'inline', text: 'x' },
          },
        },
      },
      () => Promise.reject(new Error('no fetch')),
    ),
    writableStore: createMemoryStore(),
    settingsPort: createMemorySettingsPort(),
    user: { username: 'ana', displayName: 'Ana', hostname: 'debian', avatarUrl: '/a.svg' },
    locale: 'pt-BR',
    workArea: { x: 0, y: 32, width: 1280, height: 688 },
    launch: { bootSkip: false },
    ...overrides,
  };
}

describe('createKernel', () => {
  it('computes home and the initial session from persisted settings', async () => {
    const kernel = await createKernel(
      deps({ settingsPort: createMemorySettingsPort({ system: { hasBooted: true } }) }),
    );
    expect(kernel.home).toBe('/home/ana');
    expect(kernel.session.store.getState().state).toBe('login');
    await kernel.session.login();
    expect(kernel.settings.get('system', 'hasBooted')).toBe(true);
  });

  it('reuses single-instance apps', async () => {
    const kernel = await createKernel(deps());
    const first = await kernel.launch('settings');
    kernel.windows.minimize(first.windowId);
    const second = await kernel.launch('settings');
    expect(second).toEqual({ ...first, reused: true });
    expect(kernel.windows.store.getState().windows[first.windowId]?.state).toBe('normal');
    const files1 = await kernel.launch('files');
    const files2 = await kernel.launch('files');
    expect(files1.pid).not.toBe(files2.pid);
  });

  it('hands new launch args to a running single-instance app', async () => {
    const kernel = await createKernel(deps());
    const first = await kernel.launch('settings', { path: 'appearance' });
    await kernel.launch('settings', { path: 'region' });
    expect(kernel.processes.store.getState().processes[first.pid]?.args).toEqual({
      path: 'region',
    });
    await kernel.launch('settings');
    expect(kernel.processes.store.getState().processes[first.pid]?.args).toEqual({
      path: 'region',
    });
  });

  it('opens paths with the default app', async () => {
    const kernel = await createKernel(deps());
    const folder = await kernel.openPath('/home/ana/Documents');
    expect(kernel.processes.list().find((p) => p.pid === folder.pid)).toMatchObject({
      appId: 'files',
      args: { path: '/home/ana/Documents' },
    });
    const doc = await kernel.openPath('/home/ana/a.md');
    expect(kernel.windows.store.getState().windows[doc.windowId]?.appId).toBe('editor');
    expect((await kernel.appsForPath('/home/ana/a.md')).map((m) => m.id)).toEqual(['editor']);
    await expect(kernel.openPath('/home/ana/x.bin')).rejects.toMatchObject({ code: 'EINVAL' });
  });

  it('kills the process when its window closes and on logout', async () => {
    const kernel = await createKernel(deps({ launch: { bootSkip: true } }));
    const a = await kernel.launch('files');
    kernel.closeWindow(a.windowId);
    expect(kernel.processes.list()).toEqual([]);
    await kernel.launch('files');
    kernel.session.logout();
    expect(kernel.processes.list()).toEqual([]);
    expect(kernel.windows.store.getState().order).toEqual([]);
  });
});
