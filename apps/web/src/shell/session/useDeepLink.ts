import { useEffect, useRef } from 'react';
import { useKernel, useKernelStore, useLaunchParams, useTranslator } from '../../platform/hooks.ts';

/**
 * `?open=<app>[&path=…]`: once the desktop is reached, opens the app (Files opens the path
 * itself; other apps receive it as `args.path`), then removes the query from the URL.
 */
export function useDeepLink(): void {
  const kernel = useKernel();
  const t = useTranslator();
  const params = useLaunchParams();
  const state = useKernelStore(
    (k) => k.session.store,
    (s) => s.state,
  );
  const handled = useRef(false);

  useEffect(() => {
    if (state !== 'desktop' || handled.current || !params.open) return;
    handled.current = true;
    const { open, path } = params;
    window.history.replaceState(null, '', window.location.pathname);
    if (!kernel.registry.get(open)) {
      kernel.notifications.post({
        title: t('shell.deepLink.unknownApp', { app: open }),
        icon: 'dialog-warning-symbolic',
      });
      return;
    }
    const opening =
      open === 'files' && path ? kernel.openPath(path) : kernel.launch(open, path ? { path } : {});
    opening.catch(() => {
      kernel.notifications.post({
        title: t('shell.deepLink.failed'),
        icon: 'dialog-warning-symbolic',
      });
    });
  }, [state, params, kernel, t]);
}
