import { Icon, isIconName, SearchEntry } from '@portfolio/ui';
import { useState } from 'react';
import { useKernel, useTranslator } from '../../platform/hooks.ts';
import { programs } from '../../programs/catalog/index.ts';
import { fold } from '../common/search.ts';
import styles from './Phosh.module.css';

export function PhoshHome() {
  const kernel = useKernel();
  const t = useTranslator();
  const [query, setQuery] = useState('');
  const apps = programs
    .map((p) => ({ ...p, title: t(p.nameKey) }))
    .filter((p) => fold(p.title).includes(fold(query.trim())))
    .sort((a, b) => a.title.localeCompare(b.title));

  return (
    <div className={styles.home} data-testid="phosh-home">
      <SearchEntry
        value={query}
        onChange={setQuery}
        label={t('shell.phosh.searchApps')}
        placeholder={t('shell.phosh.searchApps')}
      />
      <div className={styles.homeGrid}>
        {apps.map((app) => (
          <button
            key={app.id}
            type="button"
            className={styles.homeApp}
            onClick={() => {
              void kernel.launch(app.id);
            }}
          >
            {isIconName(app.icon) && <Icon name={app.icon} size={56} />}
            <span>{app.title}</span>
          </button>
        ))}
      </div>
    </div>
  );
}
