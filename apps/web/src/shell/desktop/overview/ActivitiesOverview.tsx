import { Button, SearchEntry } from '@portfolio/ui';
import { useEffect, useMemo, useState } from 'react';
import { useKernel, useSettings, useTranslator } from '../../../platform/hooks.ts';
import { programs } from '../../../programs/catalog/index.ts';
import { portfolioFor, xdgDisplayName, type SettingsPageId } from '../../../programs/sdk/index.ts';
import { createFileIndex } from '../../common/file-index.ts';
import { searchAll, type SearchResult } from '../../common/search.ts';
import { AppGrid } from './AppGrid.tsx';
import { SearchResults } from './SearchResults.tsx';
import { WindowThumbnails } from './WindowThumbnails.tsx';
import styles from './ActivitiesOverview.module.css';

const SETTINGS_PAGES: readonly SettingsPageId[] = [
  'appearance',
  'dock',
  'region',
  'accessibility',
  'sound',
  'system',
  'privacy',
];

export interface ActivitiesOverviewProps {
  mode: 'windows' | 'apps';
  initialQuery: string;
  onClose: () => void;
}

export function ActivitiesOverview({ mode, initialQuery, onClose }: ActivitiesOverviewProps) {
  const kernel = useKernel();
  const t = useTranslator();
  const locale = useSettings('region', 'locale');
  const [query, setQuery] = useState(initialQuery);
  const [showApps, setShowApps] = useState(mode === 'apps');
  const [results, setResults] = useState<SearchResult[]>([]);
  const index = useMemo(() => createFileIndex(kernel), [kernel]);

  useEffect(() => index.dispose, [index]);

  useEffect(() => {
    let active = true;
    const hasSettings = Boolean(kernel.registry.get('settings'));
    void searchAll(query, {
      apps: programs.map((p) => ({ appId: p.id, title: t(p.nameKey) })),
      settings: hasSettings
        ? SETTINGS_PAGES.map((page) => ({
            page,
            title: t(`settings.pages.${page}`),
            keywords: t(`settings.keywords.${page}`).split(','),
          }))
        : [],
      portfolio: (() => {
        const content = portfolioFor({ locale, home: kernel.home });
        return [
          ...content.projects.map((p) => ({
            appId: 'projects' as const,
            path: p.slug,
            title: p.title,
            keywords: [p.tagline, ...p.stack],
          })),
          ...content.experience.map((e) => ({
            appId: 'about' as const,
            path: e.id,
            title: `${e.company} · ${e.role}`,
            keywords: e.stack,
          })),
        ];
      })(),
      files: async () =>
        (await index.paths()).map((path) => ({
          path,
          title: xdgDisplayName(path, kernel.home, t),
        })),
    }).then((found) => {
      if (active) setResults(found);
    });
    return () => {
      active = false;
    };
  }, [query, kernel, index, t, locale]);

  const open = (result: SearchResult) => {
    onClose();
    if (result.kind === 'app') void kernel.launch(result.appId);
    else if (result.kind === 'setting') void kernel.launch('settings', { path: result.page });
    else if (result.kind === 'portfolio') void kernel.launch(result.appId, { path: result.path });
    else void kernel.openPath(result.path);
  };

  const searching = query.trim() !== '';

  return (
    <div
      className={styles.overview}
      role="dialog"
      aria-modal="true"
      aria-label={t('shell.overview.label')}
      data-testid="activities-overview"
      onKeyDown={(event) => {
        if (event.key === 'Escape') onClose();
      }}
      onClick={(event) => {
        if (event.target === event.currentTarget) onClose();
      }}
    >
      <div className={styles.searchBar}>
        <SearchEntry
          value={query}
          onChange={setQuery}
          label={t('shell.overview.search')}
          placeholder={t('shell.overview.search')}
          autoFocus
          onKeyDown={(event) => {
            const first = results[0];
            if (event.key === 'Enter' && first) open(first);
          }}
        />
      </div>
      <div className={styles.body}>
        {searching ? (
          <SearchResults results={results} onOpen={open} />
        ) : showApps ? (
          <AppGrid
            onLaunch={(appId) => {
              onClose();
              void kernel.launch(appId);
            }}
          />
        ) : (
          <WindowThumbnails onPick={onClose} />
        )}
      </div>
      {!searching && !showApps && (
        <Button
          variant="pill"
          className={styles.showApps}
          onClick={() => {
            setShowApps(true);
          }}
        >
          {t('shell.overview.showApps')}
        </Button>
      )}
    </div>
  );
}
