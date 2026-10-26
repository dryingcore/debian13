import { VfsError, type SettingsPort } from '@portfolio/kernel';
import { DEFAULT_DB_NAME, isQuotaError, openOsDb } from './idb.ts';

const KEY = 'current';

export async function createIdbSettingsPort(dbName = DEFAULT_DB_NAME): Promise<SettingsPort> {
  const db = await openOsDb(dbName);
  return {
    read: () => db.get('settings', KEY),
    async write(settings) {
      try {
        await db.put('settings', settings, KEY);
      } catch (error) {
        if (isQuotaError(error)) throw new VfsError('ENOSPC', 'settings');
        throw error;
      }
    },
    async clear() {
      await db.delete('settings', KEY);
    },
  };
}
