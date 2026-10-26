import type { Locale } from './types.ts';

export type DateTimeStyle = 'clock' | 'topbar' | 'calendarTitle' | 'full';

const stripDot = (value: string) => value.replace(/\.$/, '');

function part(date: Date, locale: Locale, options: Intl.DateTimeFormatOptions): string {
  return stripDot(new Intl.DateTimeFormat(locale, options).format(date));
}

export function formatDateTime(date: Date, locale: Locale, style: DateTimeStyle): string {
  const clock = part(date, locale, { hour: '2-digit', minute: '2-digit', hourCycle: 'h23' });
  switch (style) {
    case 'clock':
      return clock;
    case 'topbar': {
      const weekday = part(date, locale, { weekday: 'short' });
      const day = part(date, locale, { day: 'numeric' });
      const month = part(date, locale, { month: 'short' });
      // GNOME: "Mon Oct 26  14:32" (two spaces before the time) / "seg 26 out 14:32".
      return locale === 'en'
        ? `${weekday} ${month} ${day}  ${clock}`
        : `${weekday} ${day} ${month} ${clock}`;
    }
    case 'calendarTitle':
      return part(date, locale, { month: 'long', year: 'numeric' });
    case 'full':
      return new Intl.DateTimeFormat(locale, { dateStyle: 'full', timeStyle: 'short' }).format(
        date,
      );
  }
}
