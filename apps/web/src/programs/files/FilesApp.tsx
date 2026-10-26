import type { Stat } from '@portfolio/kernel';
import { IconButton, SearchEntry } from '@portfolio/ui';
import { useEffect, useState } from 'react';
import { useDirectory, xdgDisplayName, type ProgramComponent } from '../sdk/index.ts';
import { FileGrid } from './FileGrid.tsx';
import { FileList } from './FileList.tsx';
import { createNavigation, matchesFilter, sortEntries } from './files-model.ts';
import { PathBar } from './PathBar.tsx';
import { Sidebar } from './Sidebar.tsx';
import styles from './FilesApp.module.css';

const FilesApp: ProgramComponent = ({ ctx }) => {
  const { t } = ctx;
  const [nav, setNav] = useState(() => createNavigation(ctx.args.path ?? ctx.home));
  const [view, setView] = useState<'grid' | 'list'>(ctx.formFactor === 'mobile' ? 'list' : 'grid');
  const [filter, setFilter] = useState<string | null>(null);
  const [selected, setSelected] = useState<ReadonlySet<string>>(new Set());
  const [placesOpen, setPlacesOpen] = useState(false);
  const { entries, error, loading } = useDirectory(ctx, nav.current);

  const title = xdgDisplayName(nav.current, ctx.home, t);
  useEffect(() => {
    ctx.window.setTitle(title);
  }, [ctx.window, title]);

  const navigate = (path: string) => {
    setNav((n) => n.go(path));
    setSelected(new Set());
    setFilter(null);
    setPlacesOpen(false);
  };

  const open = (stat: Stat) => {
    if (stat.kind === 'directory') {
      navigate(stat.path);
      return;
    }
    ctx.openPath(stat.path).catch(() => {
      ctx.notify({
        title: t('files.openFailed', { name: stat.name }),
        icon: 'dialog-warning-symbolic',
      });
    });
  };

  const visible = sortEntries(
    filter
      ? entries.filter((e) => matchesFilter(xdgDisplayName(e.path, ctx.home, t), filter))
      : entries,
    'name',
    'asc',
  );
  const View = view === 'grid' ? FileGrid : FileList;
  const showSidebar = ctx.formFactor === 'desktop' || placesOpen;

  return (
    <div className={styles.app} data-testid="files-app">
      <div className={styles.toolbar}>
        {ctx.formFactor === 'mobile' && (
          <IconButton
            icon="open-menu-symbolic"
            label={t('files.showPlaces')}
            aria-expanded={placesOpen}
            onClick={() => {
              setPlacesOpen((o) => !o);
            }}
          />
        )}
        <IconButton
          icon="go-previous-symbolic"
          label={t('files.back')}
          disabled={!nav.canBack}
          onClick={() => {
            setNav((n) => n.back());
          }}
        />
        <IconButton
          icon="go-next-symbolic"
          label={t('files.forward')}
          disabled={!nav.canForward}
          onClick={() => {
            setNav((n) => n.forward());
          }}
        />
        {filter === null ? (
          <PathBar ctx={ctx} path={nav.current} onNavigate={navigate} />
        ) : (
          <div className={styles.search}>
            <SearchEntry value={filter} onChange={setFilter} label={t('files.search')} autoFocus />
          </div>
        )}
        <IconButton
          icon="system-search-symbolic"
          label={t('files.search')}
          aria-pressed={filter !== null}
          onClick={() => {
            setFilter((f) => (f === null ? '' : null));
          }}
        />
        <IconButton
          icon={view === 'grid' ? 'view-list-symbolic' : 'view-grid-symbolic'}
          label={view === 'grid' ? t('files.listView') : t('files.gridView')}
          onClick={() => {
            setView((v) => (v === 'grid' ? 'list' : 'grid'));
          }}
        />
      </div>
      <div className={styles.body}>
        {showSidebar && <Sidebar ctx={ctx} current={nav.current} onNavigate={navigate} />}
        <main
          className={styles.content}
          onClick={(event) => {
            if (event.target === event.currentTarget) setSelected(new Set());
          }}
        >
          {error ? (
            <p className={styles.status}>{t(`vfs.errors.${error.code}`)}</p>
          ) : !loading && visible.length === 0 ? (
            <p className={styles.status}>{filter ? t('files.noResults') : t('files.empty')}</p>
          ) : (
            <View
              ctx={ctx}
              entries={visible}
              selected={selected}
              onSelect={(stat) => {
                setSelected(new Set([stat.path]));
              }}
              onOpen={open}
            />
          )}
        </main>
      </div>
      <footer className={styles.footer}>{t('files.itemCount', { count: visible.length })}</footer>
    </div>
  );
};

export default FilesApp;
