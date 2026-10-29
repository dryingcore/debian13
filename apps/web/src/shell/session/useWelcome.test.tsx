import { render } from '@testing-library/react';
import { act } from 'react';
import { describe, expect, it } from 'vitest';
import type { LaunchParams } from '../../platform/launch-params.ts';
import type { ProgramManifest } from '../../programs/sdk/index.ts';
import { createTestKernel, withKernel } from '../../test/test-kernel.tsx';
import { useWelcome } from './useWelcome.ts';

const about: ProgramManifest = {
  id: 'about',
  nameKey: 'xdg.Home',
  icon: 'user-home',
  category: 'portfolio',
  mimeTypes: [],
  singleInstance: true,
  pinnedByDefault: true,
  defaultWindow: { width: 400, height: 300, minWidth: 200, minHeight: 150 },
  load: () => Promise.resolve({ default: () => null }),
};

function Probe() {
  useWelcome();
  return null;
}

async function setup(params: LaunchParams, welcomeShown = false) {
  const kernel = await createTestKernel([about]);
  if (welcomeShown) await kernel.settings.set('system', 'welcomeShown', true);
  await act(async () => {
    render(withKernel(kernel, <Probe />, params));
    await Promise.resolve();
  });
  return kernel;
}

describe('useWelcome', () => {
  it('opens "about" once on the first visit and remembers it', async () => {
    const kernel = await setup({ bootSkip: true });
    expect(kernel.processes.list().map((p) => p.appId)).toEqual(['about']);
    expect(kernel.settings.get('system', 'welcomeShown')).toBe(true);
  });

  it('does nothing on later visits', async () => {
    expect((await setup({ bootSkip: true }, true)).processes.list()).toEqual([]);
  });

  it('does nothing for deep links', async () => {
    expect((await setup({ bootSkip: true, open: 'files' })).processes.list()).toEqual([]);
  });

  it('does nothing with welcome=0', async () => {
    expect((await setup({ bootSkip: true, welcome: false })).processes.list()).toEqual([]);
  });
});
