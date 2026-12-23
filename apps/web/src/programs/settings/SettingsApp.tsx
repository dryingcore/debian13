import { cx, IconButton } from '@portfolio/ui';
import { useEffect, useState, type ComponentType } from 'react';
import type { ProgramComponent, ProgramContext, SettingsPageId } from '../sdk/index.ts';
import { AccessibilityPage } from './pages/AccessibilityPage.tsx';
import { AppearancePage } from './pages/AppearancePage.tsx';
import { DockPage } from './pages/DockPage.tsx';
import { PrivacyPage } from './pages/PrivacyPage.tsx';
import { RegionPage } from './pages/RegionPage.tsx';
import { SoundPage } from './pages/SoundPage.tsx';
import { SystemPage } from './pages/SystemPage.tsx';
import styles from './SettingsApp.module.css';

const PAGES: ReadonlyArray<[SettingsPageId, ComponentType<{ ctx: ProgramContext }>]> = [
  ['appearance', AppearancePage],
  ['dock', DockPage],
  ['region', RegionPage],
  ['accessibility', AccessibilityPage],
  ['sound', SoundPage],
  ['system', SystemPage],
  ['privacy', PrivacyPage],
];

const isPage = (value: string | undefined): value is SettingsPageId =>
  PAGES.some(([id]) => id === value);

const SettingsApp: ProgramComponent = ({ ctx }) => {
  const { t } = ctx;
  const mobile = ctx.formFactor === 'mobile';
  const initial = isPage(ctx.args.path) ? ctx.args.path : mobile ? null : 'appearance';
  const [page, setPage] = useState<SettingsPageId | null>(initial);
  // Launched again while open (desktop menu, search result): show the requested page.
  const [handledArgs, setHandledArgs] = useState(ctx.args);
  if (handledArgs !== ctx.args) {
    setHandledArgs(ctx.args);
    if (isPage(ctx.args.path)) setPage(ctx.args.path);
  }
  const Page = PAGES.find(([id]) => id === page)?.[1];

  useEffect(() => {
    ctx.window.setTitle(t('settings.title'));
  }, [ctx.window, t]);

  const showList = !mobile || page === null;
  const showPage = page !== null && Page;

  return (
    <div className={styles.app} data-testid="settings-app">
      {showList && (
        <nav
          className={cx(styles.sidebar, mobile && styles.fullWidth)}
          aria-label={t('settings.title')}
        >
          <ul>
            {PAGES.map(([id]) => (
              <li key={id}>
                <button
                  type="button"
                  aria-current={page === id ? 'page' : undefined}
                  className={cx(styles.pageButton, page === id && styles.activePage)}
                  onClick={() => {
                    setPage(id);
                  }}
                >
                  {t(`settings.pages.${id}`)}
                </button>
              </li>
            ))}
          </ul>
        </nav>
      )}
      {showPage && (
        <main className={styles.content} aria-label={t(`settings.pages.${page}`)}>
          <header className={styles.pageHeader}>
            {mobile && (
              <IconButton
                icon="go-previous-symbolic"
                label={t('settings.back')}
                onClick={() => {
                  setPage(null);
                }}
              />
            )}
            <h2>{t(`settings.pages.${page}`)}</h2>
          </header>
          <div className={styles.pageBody}>
            <Page ctx={ctx} />
          </div>
        </main>
      )}
    </div>
  );
};

export default SettingsApp;
