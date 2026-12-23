import type { Locale, Translator } from '@portfolio/i18n';
import type { Kernel } from '@portfolio/kernel';
import type { FormFactor, ProgramContext } from '../../programs/sdk/index.ts';

export function buildProgramContext(
  kernel: Kernel,
  window: { windowId: string; pid: number; appId: string },
  t: Translator,
  locale: Locale,
  formFactor: FormFactor,
): ProgramContext {
  const { windowId, pid, appId } = window;
  return {
    pid,
    windowId,
    args: kernel.processes.store.getState().processes[pid]?.args ?? {},
    fs: kernel.fs,
    trash: kernel.trash,
    home: kernel.home,
    user: kernel.user,
    launch: kernel.launch,
    openPath: kernel.openPath,
    appsForPath: kernel.appsForPath,
    notify: (notification) => kernel.notifications.post({ appId, ...notification }),
    settings: kernel.settings,
    window: {
      setTitle: (title) => {
        kernel.windows.setTitle(windowId, title);
      },
      close: () => {
        kernel.closeWindow(windowId);
      },
    },
    t,
    locale,
    formFactor,
  };
}
