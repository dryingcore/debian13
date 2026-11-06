import { Icon, isIconName } from '@portfolio/ui';
import { useTranslator } from '../../../platform/hooks.ts';
import { programs } from '../../../programs/catalog/index.ts';
import type { SearchResult } from '../../common/search.ts';
import styles from './ActivitiesOverview.module.css';

const GROUPS = [
  ['app', 'shell.overview.groupApps'],
  ['setting', 'shell.overview.groupSettings'],
  ['portfolio', 'shell.overview.groupPortfolio'],
  ['file', 'shell.overview.groupFiles'],
] as const;

export function SearchResults({
  results,
  onOpen,
}: {
  results: readonly SearchResult[];
  onOpen: (result: SearchResult) => void;
}) {
  const t = useTranslator();
  if (results.length === 0) return <p className={styles.empty}>{t('shell.overview.noResults')}</p>;
  return (
    <div className={styles.results} data-testid="search-results">
      {GROUPS.map(([kind, label]) => {
        const group = results.filter((r) => r.kind === kind);
        if (group.length === 0) return null;
        return (
          <section key={kind} aria-label={t(label)}>
            <h3>{t(label)}</h3>
            <div className={styles.resultRow}>
              {group.map((result) => {
                const icon =
                  result.kind === 'app'
                    ? programs.find((p) => p.id === result.appId)?.icon
                    : result.kind === 'setting'
                      ? 'preferences-system'
                      : result.kind === 'portfolio'
                        ? programs.find((p) => p.id === result.appId)?.icon
                        : 'text-x-generic';
                return (
                  <button
                    key={
                      result.kind === 'app'
                        ? result.appId
                        : result.kind === 'setting'
                          ? result.page
                          : result.path
                    }
                    type="button"
                    className={styles.tile}
                    onClick={() => {
                      onOpen(result);
                    }}
                  >
                    {icon && isIconName(icon) && <Icon name={icon} size={56} />}
                    <span>{result.title}</span>
                  </button>
                );
              })}
            </div>
          </section>
        );
      })}
    </div>
  );
}
