export type Locale = 'pt-BR' | 'en';

export const LOCALES: readonly Locale[] = ['pt-BR', 'en'];

export interface PluralForms {
  readonly one: string;
  readonly other: string;
}

/** Same tree as the source catalog, with every leaf widened to `string` / `PluralForms`. */
export type CatalogShape<T> = {
  readonly [K in keyof T]: T[K] extends PluralForms
    ? PluralForms
    : T[K] extends string
      ? string
      : CatalogShape<T[K]>;
};

/** Dotted paths to every leaf of a catalog tree. */
export type LeafPaths<T, Prefix extends string = ''> = {
  [K in keyof T & string]: T[K] extends string | PluralForms
    ? `${Prefix}${K}`
    : LeafPaths<T[K], `${Prefix}${K}.`>;
}[keyof T & string];

export type TranslationParams = Readonly<Record<string, string | number>>;
