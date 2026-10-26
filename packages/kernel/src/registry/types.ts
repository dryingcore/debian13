export type AppCategory = 'system' | 'portfolio' | 'utilities' | 'games' | 'internet';

export interface AppManifest<TModule = unknown> {
  id: string;
  /** i18n key of the app name; translated by the UI layer. */
  nameKey: string;
  icon: string;
  category: AppCategory;
  /** Supports wildcards such as `image/*`. */
  mimeTypes: readonly string[];
  singleInstance: boolean;
  pinnedByDefault: boolean;
  defaultWindow: { width: number; height: number; minWidth: number; minHeight: number };
  load: () => Promise<TModule>;
}

export interface AppRegistry {
  get(id: string): AppManifest | undefined;
  list(): readonly AppManifest[];
  appsForMime(mime: string): readonly AppManifest[];
  defaultAppForMime(mime: string): AppManifest | undefined;
}
