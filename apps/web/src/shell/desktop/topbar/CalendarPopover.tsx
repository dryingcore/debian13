import { formatDateTime } from '@portfolio/i18n';
import { Button, cx, IconButton } from '@portfolio/ui';
import { useState } from 'react';
import { useKernel, useKernelStore, useSettings, useTranslator } from '../../../platform/hooks.ts';
import { monthGrid } from './calendar.ts';
import styles from './CalendarPopover.module.css';

const sameDay = (a: Date, b: Date) => a.toDateString() === b.toDateString();

export function CalendarPopover({ now }: { now: Date }) {
  const kernel = useKernel();
  const t = useTranslator();
  const locale = useSettings('region', 'locale');
  const notifications = useKernelStore(
    (k) => k.notifications.store,
    (s) => s.items,
  );
  const [month, setMonth] = useState(() => new Date(now.getFullYear(), now.getMonth(), 1));
  const weekday = new Intl.DateTimeFormat(locale, { weekday: 'narrow' });
  const grid = monthGrid(month.getFullYear(), month.getMonth(), 0);
  const shift = (delta: number) => {
    setMonth((m) => new Date(m.getFullYear(), m.getMonth() + delta, 1));
  };

  return (
    <div className={styles.panel}>
      <section className={styles.notifications} aria-label={t('shell.topbar.calendar')}>
        {notifications.length === 0 ? (
          <p className={styles.empty}>{t('shell.calendar.noNotifications')}</p>
        ) : (
          <>
            <ul>
              {notifications.map((n) => (
                <li key={n.id}>
                  <strong>{n.title}</strong>
                  {n.body && <span>{n.body}</span>}
                </li>
              ))}
            </ul>
            <Button
              variant="flat"
              onClick={() => {
                kernel.notifications.clear();
              }}
            >
              {t('shell.calendar.clear')}
            </Button>
          </>
        )}
      </section>
      <section className={styles.calendar}>
        <div className={styles.monthHeader}>
          <IconButton
            icon="pan-start-symbolic"
            label={t('shell.calendar.previous')}
            onClick={() => {
              shift(-1);
            }}
          />
          <h3>{formatDateTime(month, locale, 'calendarTitle')}</h3>
          <IconButton
            icon="pan-end-symbolic"
            label={t('shell.calendar.next')}
            onClick={() => {
              shift(1);
            }}
          />
        </div>
        <table className={styles.grid}>
          <thead>
            <tr>
              {grid[0]?.map(({ date }) => (
                <th key={date.toISOString()} scope="col">
                  {weekday.format(date)}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {grid.map((week) => (
              <tr key={week[0]?.date.toISOString()}>
                {week.map(({ date, inMonth }) => (
                  <td
                    key={date.toISOString()}
                    className={cx(!inMonth && styles.outside, sameDay(date, now) && styles.today)}
                    aria-current={sameDay(date, now) ? 'date' : undefined}
                  >
                    {date.getDate()}
                  </td>
                ))}
              </tr>
            ))}
          </tbody>
        </table>
      </section>
    </div>
  );
}
