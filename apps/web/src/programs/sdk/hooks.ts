import {
  isVfsError,
  type SettingKey,
  type Settings,
  type SettingsGroup,
  type Stat,
  type VfsError,
} from '@portfolio/kernel';
import { mimeTypeOf } from '@portfolio/kernel';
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

/** Object URL for a VFS file (revoked on change/unmount); `null` while loading or when missing. */
export function useFileUrl(ctx: Pick<ProgramContext, 'fs'>, path: string | null): string | null {
  const [state, setState] = useState<{ path: string; url: string } | null>(null);

  useEffect(() => {
    if (!path) return;
    let active = true;
    let url = '';
    ctx.fs.readFile(path).then(
      (bytes) => {
        if (!active) return;
        url = URL.createObjectURL(new Blob([bytes.slice()], { type: mimeTypeOf(path, 'file') }));
        setState({ path, url });
      },
      () => undefined,
    );
    return () => {
      active = false;
      if (url) URL.revokeObjectURL(url);
    };
  }, [ctx.fs, path]);

  return state && state.path === path ? state.url : null;
}
