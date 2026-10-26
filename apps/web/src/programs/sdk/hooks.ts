import {
  isVfsError,
  type SettingKey,
  type Settings,
  type SettingsGroup,
  type Stat,
  type VfsError,
} from '@portfolio/kernel';
import { useEffect, useState } from 'react';
import { useStore } from 'zustand';
import type { ProgramContext } from './types.ts';

export function useSettingValue<G extends SettingsGroup, K extends SettingKey<G>>(
  ctx: Pick<ProgramContext, 'settings'>,
  group: G,
  key: K,
): Settings[G][K] {
  return useStore(ctx.settings.store, (s) => s[group][key]);
}

export interface DirectoryState {
  entries: Stat[];
  error: VfsError | null;
  loading: boolean;
}

/** Lists a directory and keeps it fresh through `fs.watch`. */
export function useDirectory(ctx: Pick<ProgramContext, 'fs'>, path: string): DirectoryState {
  const [state, setState] = useState<{
    path: string | null;
    entries: Stat[];
    error: VfsError | null;
  }>({ path: null, entries: [], error: null });

  useEffect(() => {
    let active = true;
    const load = () => {
      ctx.fs.readdir(path).then(
        (entries) => {
          if (active) setState({ path, entries, error: null });
        },
        (error: unknown) => {
          if (!active) return;
          if (isVfsError(error)) setState({ path, entries: [], error });
          else throw error;
        },
      );
    };
    load();
    const unwatch = ctx.fs.watch(path, load);
    return () => {
      active = false;
      unwatch();
    };
  }, [ctx.fs, path]);

  return { entries: state.entries, error: state.error, loading: state.path !== path };
}
