import { createTranslator, type Translator } from '@portfolio/i18n';
import type { Kernel, SettingKey, Settings, SettingsGroup } from '@portfolio/kernel';
import { useContext, useMemo } from 'react';
import { useStore, type StoreApi } from 'zustand';
import { KernelContext, type KernelContextValue } from './kernel-context.ts';
import type { LaunchParams } from './launch-params.ts';

function useKernelContext(): KernelContextValue {
  const value = useContext(KernelContext);
  if (!value) throw new Error('useKernel must be used inside <KernelProvider>');
  return value;
}

export const useKernel = (): Kernel => useKernelContext().kernel;
export const useLaunchParams = (): LaunchParams => useKernelContext().launchParams;

export function useKernelStore<S, T>(
  pick: (kernel: Kernel) => StoreApi<S>,
  selector: (state: S) => T,
): T {
  return useStore(pick(useKernel()), selector);
}

export function useSettings<G extends SettingsGroup, K extends SettingKey<G>>(
  group: G,
  key: K,
): Settings[G][K] {
  return useKernelStore(
    (k) => k.settings.store,
    (s) => s[group][key],
  );
}

export function useTranslator(): Translator {
  const locale = useSettings('region', 'locale');
  return useMemo(() => createTranslator(locale), [locale]);
}
