import { useEffect, useRef } from 'react';
import { useKernel, useKernelStore, useLaunchParams } from '../../platform/hooks.ts';

const WELCOME_APP = 'about';

/** First visit: open "Sobre mim" once when the desktop appears (skipped for deep links and `?welcome=0`). */
export function useWelcome(): void {
  const kernel = useKernel();
  const params = useLaunchParams();
  const state = useKernelStore(
    (k) => k.session.store,
    (s) => s.state,
  );
  const done = useRef(false);

  useEffect(() => {
    if (state !== 'desktop' || done.current) return;
    done.current = true;
    if (params.open || params.welcome === false) return;
    if (kernel.settings.get('system', 'welcomeShown') || !kernel.registry.get(WELCOME_APP)) return;
    void kernel.launch(WELCOME_APP).then(() => kernel.settings.set('system', 'welcomeShown', true));
  }, [state, params, kernel]);
}
