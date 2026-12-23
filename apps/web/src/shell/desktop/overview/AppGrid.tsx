import { cx, Icon, isIconName } from '@portfolio/ui';
import { useState } from 'react';
import { useTranslator } from '../../../platform/hooks.ts';
import { programs } from '../../../programs/catalog/index.ts';
import styles from './ActivitiesOverview.module.css';

const PAGE_SIZE = 24;

export function AppGrid({ onLaunch }: { onLaunch: (appId: string) => void }) {
  const t = useTranslator();
  const [page, setPage] = useState(0);
  const sorted = [...programs].sort((a, b) => t(a.nameKey).localeCompare(t(b.nameKey)));
  const pages = Math.max(1, Math.ceil(sorted.length / PAGE_SIZE));
  const visible = sorted.slice(page * PAGE_SIZE, (page + 1) * PAGE_SIZE);

  return (
    <div className={styles.appGrid} data-testid="app-grid">
      <div className={styles.apps}>
        {visible.map((app) => (
          <button
            key={app.id}
            type="button"
            className={styles.tile}
            onClick={() => {
              onLaunch(app.id);
            }}
          >
            {isIconName(app.icon) && <Icon name={app.icon} size={64} />}
            <span>{t(app.nameKey)}</span>
          </button>
        ))}
      </div>
      {pages > 1 && (
        <div className={styles.pager}>
          {Array.from({ length: pages }, (_, index) => (
            <button
              key={index}
              type="button"
              aria-label={t('shell.overview.page', { page: index + 1 })}
              aria-current={index === page}
              className={cx(styles.pageDot, index === page && styles.pageDotActive)}
              onClick={() => {
                setPage(index);
              }}
            />
          ))}
        </div>
      )}
    </div>
  );
}
