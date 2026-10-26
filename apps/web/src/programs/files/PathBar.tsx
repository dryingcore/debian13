import { xdgDisplayName, type ProgramContext } from '../sdk/index.ts';
import styles from './PathBar.module.css';

/** Breadcrumbs from the home folder (or from `/` outside home). */
export function pathSegments(path: string, home: string): string[] {
  const root = path === home || path.startsWith(`${home}/`) ? home : '/';
  const rest = path.slice(root === '/' ? 1 : root.length + 1);
  const segments = [root];
  for (const name of rest.split('/').filter(Boolean)) {
    const previous = segments.at(-1) ?? '/';
    segments.push(previous === '/' ? `/${name}` : `${previous}/${name}`);
  }
  return segments;
}

export function PathBar({
  ctx,
  path,
  onNavigate,
}: {
  ctx: ProgramContext;
  path: string;
  onNavigate: (path: string) => void;
}) {
  const segments = pathSegments(path, ctx.home);
  return (
    <ol className={styles.bar} aria-label={ctx.t('files.places')}>
      {segments.map((segment, index) => (
        <li key={segment}>
          <button
            type="button"
            className={styles.segment}
            aria-current={index === segments.length - 1 ? 'location' : undefined}
            onClick={() => {
              onNavigate(segment);
            }}
          >
            {segment === '/' ? ctx.t('files.computer') : xdgDisplayName(segment, ctx.home, ctx.t)}
          </button>
        </li>
      ))}
    </ol>
  );
}
