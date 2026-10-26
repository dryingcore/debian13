import type { Locale } from './types.ts';

export function detectLocale(languages: readonly string[]): Locale {
  const first = languages[0]?.toLowerCase() ?? '';
  return first.startsWith('pt') ? 'pt-BR' : 'en';
}
