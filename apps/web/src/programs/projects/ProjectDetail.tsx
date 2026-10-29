import type { Project } from '../sdk/index.ts';
import { Button, Chip, IconButton, RichText } from '@portfolio/ui';
import type { ProgramContext } from '../sdk/index.ts';
import styles from './ProjectsApp.module.css';

export function ProjectDetail({
  ctx,
  project,
  onBack,
}: {
  ctx: ProgramContext;
  project: Project;
  onBack: () => void;
}) {
  const { t } = ctx;
  const link = (href: string, label: string) => (
    <a className={styles.linkButton} href={href} target="_blank" rel="noopener noreferrer">
      {label}
    </a>
  );
  return (
    <article className={styles.detail} aria-labelledby="project-title">
      <IconButton icon="go-previous-symbolic" label={t('projects.back')} onClick={onBack} />
      <h1 id="project-title">{project.title}</h1>
      <p className={styles.tagline}>{project.tagline}</p>
      <dl className={styles.meta}>
        <div>
          <dt>{t('projects.role')}</dt>
          <dd>{project.role}</dd>
        </div>
        <div>
          <dt>{t('projects.period')}</dt>
          <dd>{project.period}</dd>
        </div>
      </dl>
      <div className={styles.chips} aria-label={t('projects.stack')}>
        {project.stack.map((s) => (
          <Chip key={s}>{s}</Chip>
        ))}
      </div>
      {project.highlights.length > 0 && (
        <ul className={styles.highlights} aria-label={t('projects.highlights')}>
          {project.highlights.map((h) => (
            <li key={h}>{h}</li>
          ))}
        </ul>
      )}
      <RichText html={project.html} />
      <div className={styles.actions}>
        {project.links.demo && link(project.links.demo, t('projects.openDemo'))}
        {project.links.code && link(project.links.code, t('projects.viewCode'))}
        <Button
          onClick={() => void ctx.launch('files', { path: `${ctx.home}/Projects/${project.slug}` })}
        >
          {t('projects.openFolder')}
        </Button>
      </div>
    </article>
  );
}
