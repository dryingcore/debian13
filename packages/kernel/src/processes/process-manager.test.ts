import { expect, it } from 'vitest';
import { createEventBus } from '../events/bus.ts';
import type { KernelEvents } from '../events/kernel-events.ts';
import { createAppRegistry } from '../registry/registry.ts';
import { testManifest } from '../test-manifests.ts';
import { createProcessManager } from './process-manager.ts';

it('spawns processes with increasing pids and kills them', () => {
  const bus = createEventBus<KernelEvents>();
  const events: string[] = [];
  bus.on('process:started', (e) => events.push(`start ${String(e.pid)}`));
  bus.on('process:exited', (e) => events.push(`exit ${String(e.pid)}`));
  const pm = createProcessManager({ registry: createAppRegistry([testManifest('files')]), bus });
  const a = pm.spawn('files', { path: '/home' });
  const b = pm.spawn('files');
  expect(a).toMatchObject({ pid: 1000, appId: 'files', args: { path: '/home' } });
  expect(b.pid).toBe(1001);
  expect(pm.findByApp('files')?.pid).toBe(1000);
  pm.kill(1000);
  expect(pm.list().map((p) => p.pid)).toEqual([1001]);
  expect(events).toEqual(['start 1000', 'start 1001', 'exit 1000']);
  expect(() => pm.spawn('nope')).toThrow('Unknown app: nope');
});
