import { useCallback, useState } from 'react';
import { useFormFactor } from '../../platform/form-factor.ts';
import { useKernel, useKernelStore } from '../../platform/hooks.ts';
import { DesktopShell } from '../desktop/DesktopShell.tsx';
import { PhoshLockScreen } from '../mobile/PhoshLockScreen.tsx';
import { PhoshShell } from '../mobile/PhoshShell.tsx';
import { GrubScreen } from './GrubScreen.tsx';
import { LockScreen } from './LockScreen.tsx';
import { LoginScreen } from './LoginScreen.tsx';
import { PlymouthScreen } from './PlymouthScreen.tsx';
import { PoweredOffScreen } from './PoweredOffScreen.tsx';
import styles from './SessionRoot.module.css';
import { useDeepLink } from './useDeepLink.ts';
import { useWelcome } from './useWelcome.ts';

function BootSequence() {
  const kernel = useKernel();
  const [phase, setPhase] = useState<'grub' | 'plymouth'>('grub');
  const toPlymouth = useCallback(() => {
    setPhase('plymouth');
  }, []);
  const finish = useCallback(() => {
    kernel.session.finishBoot();
  }, [kernel]);
  return phase === 'grub' ? (
    <GrubScreen onContinue={toPlymouth} />
  ) : (
    <PlymouthScreen onDone={finish} />
  );
}

/** Renders the screen for the current session state (boot → login → desktop ⇄ lock, off). */
export function SessionRoot() {
  const state = useKernelStore(
    (k) => k.session.store,
    (s) => s.state,
  );
  const formFactor = useFormFactor();
  useDeepLink();
  useWelcome();

  return (
    <div data-testid="session-root" data-session-state={state}>
      {state === 'booting' && <BootSequence />}
      {state === 'login' && (formFactor === 'mobile' ? <PhoshLockScreen /> : <LoginScreen />)}
      {/* The shell stays mounted under the lock screen so open apps keep their state. */}
      {(state === 'desktop' || state === 'locked') && (
        <div className={styles.shell} inert={state === 'locked'}>
          {formFactor === 'mobile' ? <PhoshShell /> : <DesktopShell locked={state === 'locked'} />}
        </div>
      )}
      {state === 'locked' && (formFactor === 'mobile' ? <PhoshLockScreen /> : <LockScreen />)}
      {state === 'off' && <PoweredOffScreen />}
    </div>
  );
}
