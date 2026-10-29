import type { Locale, Translator } from '@portfolio/i18n';

const monthLabel = (value: string, locale: Locale) => {
  const [year, month] = value.split('-').map(Number) as [number, number];
  const name = new Intl.DateTimeFormat(locale, { month: 'short' })
    .format(new Date(year, month - 1, 1))
    .replace(/\.$/, '');
  return `${name} ${String(year)}`;
};

/** "jan 2026 – Presente" / "Oct 2024 – Jan 2025". */
export function formatPeriod(
  start: string,
  end: string | null,
  locale: Locale,
  t: Translator,
): string {
  return `${monthLabel(start, locale)} – ${end ? monthLabel(end, locale) : t('about.present')}`;
}

/** Newest first; on equal start, ongoing roles come first. */
export function sortTimeline<T extends { start: string; end: string | null }>(
  items: readonly T[],
): T[] {
  return [...items].sort((a, b) => {
    if (a.start !== b.start) return b.start.localeCompare(a.start);
    if (a.end === b.end) return 0;
    if (a.end === null) return -1;
    if (b.end === null) return 1;
    return b.end.localeCompare(a.end);
  });
}
