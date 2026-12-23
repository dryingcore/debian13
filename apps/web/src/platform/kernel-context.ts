import type { Kernel } from '@portfolio/kernel';
import { createContext } from 'react';
import type { LaunchParams } from './launch-params.ts';

export interface KernelContextValue {
  kernel: Kernel;
  launchParams: LaunchParams;
}

export const KernelContext = createContext<KernelContextValue | null>(null);
