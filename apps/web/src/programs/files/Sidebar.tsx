import { cx, Icon } from '@portfolio/ui';
import { iconForStat, TRASH_FILES_DIR, xdgDisplayName, type ProgramContext } from '../sdk/index.ts';
import styles from './Sidebar.module.css';

const PLACES = [
  '',
  'Desktop',
  'Documents',
  'Projects',
  'Pictures',
  'Games',
  TRASH_FILES_DIR,
] as const;

export interface SidebarProps {
  ctx: ProgramContext;
  current: string;
  onNavigate: (path: string) => void;
  /** Drop of dragged items / computer files on a place. */
  onDropInto: (path: string, transfer: DataTransfer, copy: boolean) => void;
}

export function Sidebar({ ctx, current, onNavigate, onDropInto }: SidebarProps) {
  return (
    <nav className={styles.sidebar} aria-label={ctx.t('files.places')}>
      <ul>
        {PLACES.map((place) => {
          const path = place ? `${ctx.home}/${place}` : ctx.home;
          return (
            <li key={path}>
              <button
                type="button"
                className={cx(styles.place, current === path && styles.active)}
                aria-current={current === path ? 'page' : undefined}
                onClick={() => {
                  onNavigate(path);
                }}
                onDragOver={(event) => {
                  event.preventDefault();
                }}
                onDrop={(event) => {
                  event.preventDefault();
                  onDropInto(path, event.dataTransfer, event.ctrlKey);
                }}
              >
                <Icon
                  name={iconForStat({ path, kind: 'directory', mime: 'inode/directory' }, ctx.home)}
                  size={20}
                />
                <span>{xdgDisplayName(path, ctx.home, ctx.t)}</span>
              </button>
            </li>
          );
        })}
      </ul>
    </nav>
  );
}
