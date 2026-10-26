import type { SettingsPort } from '@portfolio/kernel';
import { DEFAULT_DB_NAME, openOsDb } from './idb.ts';

const KEY = 'current';

export async function createIdbSettingsPort(dbName = DEFAULT_DB_NAME): Promise<SettingsPort> {
  const db = await openOsDb(dbName);
  return {
    read: () => db.get('settings', KEY),
    async write(settings) {
      await db.put('settings', settings, KEY);
    },
    async clear() {
      await db.delete('settings', KEY);
    },
  };
}
