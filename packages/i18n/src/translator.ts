import { en } from './catalogs/en.ts';
import { ptBR } from './catalogs/pt-BR.ts';
import type { CatalogShape, LeafPaths, Locale, PluralForms, TranslationParams } from './types.ts';

export type Catalog = CatalogShape<typeof ptBR>;
export type TranslationKey = LeafPaths<typeof ptBR>;
export type Translator = (key: TranslationKey, params?: TranslationParams) => string;

const catalogs: Readonly<Record<Locale, Catalog>> = { 'pt-BR': ptBR, en };

function lookup(catalog: Catalog, key: string): string | PluralForms | undefined {
  let node: unknown = catalog;
  for (const part of key.split('.')) {
    if (typeof node !== 'object' || node === null) return undefined;
    node = (node as Record<string, unknown>)[part];
  }
  if (typeof node === 'string') return node;
  if (typeof node === 'object' && node !== null && 'other' in node) return node as PluralForms;
  return undefined;
}

function interpolate(template: string, params: TranslationParams | undefined): string {
  if (!params) return template;
  return template.replace(/\{(\w+)\}/g, (match, name: string) =>
    name in params ? String(params[name]) : match,
  );
}

export function createTranslator(locale: Locale): Translator {
  const catalog = catalogs[locale];
  const plurals = new Intl.PluralRules(locale);
  return (key, params) => {
    const entry = lookup(catalog, key);
    if (entry === undefined) return key;
    if (typeof entry === 'string') return interpolate(entry, params);
    const count = Number(params?.['count'] ?? 0);
    const form = plurals.select(count) === 'one' ? entry.one : entry.other;
    return interpolate(form, params);
  };
}
