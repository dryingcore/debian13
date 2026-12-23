import { createTranslator, detectLocale } from '@portfolio/i18n';
import {
  createBaseLayer,
  createKernel,
  createMemorySettingsPort,
  createMemoryStore,
  type AppManifest,
  type Kernel,
} from '@portfolio/kernel';
import baseDisk from 'virtual:base-disk';
import profile from 'virtual:profile';
import { StorageUnavailableError } from './idb.ts';
import { createIdbSettingsPort } from './idb-settings-port.ts';
import { createIdbWritableStore } from './idb-writable-store.ts';
import type { LaunchParams } from './launch-params.ts';

async function fetchBytes(url: string): Promise<Uint8Array> {
  const response = await fetch(url);
  if (!response.ok) throw new Error(`Failed to fetch ${url}: ${String(response.status)}`);
  return new Uint8Array(await response.arrayBuffer());
}

async function persistentStores() {
  try {
    return {
      writableStore: await createIdbWritableStore(),
      settingsPort: await createIdbSettingsPort(),
      persistent: true,
    };
  } catch (error) {
    if (!(error instanceof StorageUnavailableError)) throw error;
    return {
      writableStore: createMemoryStore(),
      settingsPort: createMemorySettingsPort(),
      persistent: false,
    };
  }
}

/** Composition of the kernel with the browser adapters. */
export async function bootKernel(
  launchParams: LaunchParams,
  manifests: readonly AppManifest[],
): Promise<Kernel> {
  const { writableStore, settingsPort, persistent } = await persistentStores();
  const kernel = await createKernel({
    manifests,
    baseLayer: createBaseLayer(baseDisk, fetchBytes),
    writableStore,
    settingsPort,
    user: {
      username: profile.username,
      displayName: profile.displayName,
      hostname: profile.hostname,
      avatarUrl: profile.avatarUrl,
    },
    locale: detectLocale(navigator.languages),
    workArea: { x: 0, y: 0, width: window.innerWidth, height: window.innerHeight },
    launch: { bootSkip: launchParams.bootSkip },
  });
  if (!persistent) {
    const t = createTranslator(kernel.settings.get('region', 'locale'));
    kernel.notifications.post({
      title: t('shell.storageUnavailable.title'),
      body: t('shell.storageUnavailable.body'),
      icon: 'dialog-warning-symbolic',
    });
  }
  return kernel;
}
