import { Card, Chip } from '@portfolio/ui';
import { useState } from 'react';
import { usePortfolio, type ProgramComponent } from '../sdk/index.ts';
import { ProjectDetail } from './ProjectDetail.tsx';
import { allTechnologies, filterProjects } from './projects-model.ts';
import styles from './ProjectsApp.module.css';

const ProjectsApp: ProgramComponent = ({ ctx }) => {
  const { t } = ctx;
  const { projects } = usePortfolio(ctx);
  const [tech, setTech] = useState<string | null>(null);
  const [selected, setSelected] = useState<string | null>(ctx.args.path ?? null);
  // A new launch (search result, terminal `open`) while open hands over new args: show that project.
  const [handledArgs, setHandledArgs] = useState(ctx.args);
  if (handledArgs !== ctx.args) {
    setHandledArgs(ctx.args);
    if (ctx.args.path) setSelected(ctx.args.path);
  }
  const current = projects.find((p) => p.slug === selected);

  if (current) {
    return (
      <div className={styles.app} data-testid="projects-app">
        <ProjectDetail
          ctx={ctx}
          project={current}
          onBack={() => {
            setSelected(null);
          }}
        />
      </div>
    );
  }

  const visible = filterProjects(projects, tech);
  return (
    <div className={styles.app} data-testid="projects-app">
      <div className={styles.filters} role="group" aria-label={t('projects.filter')}>
        <Chip
          selected={tech === null}
          onClick={() => {
            setTech(null);
          }}
        >
          {t('projects.all')}
        </Chip>
        {allTechnologies(projects).map((name) => (
          <Chip
            key={name}
            selected={tech === name}
            onClick={() => {
              setTech(tech === name ? null : name);
            }}
          >
            {name}
          </Chip>
        ))}
      </div>
      {visible.length === 0 ? (
        <p className={styles.empty}>{t('projects.empty')}</p>
      ) : (
        <div className={styles.grid}>
          {visible.map((project) => (
            <Card
              key={project.slug}
              onClick={() => {
                setSelected(project.slug);
              }}
            >
              <span className={styles.cardHeader}>
                <strong>{project.title}</strong>
                {project.featured && <span className={styles.badge}>{t('projects.featured')}</span>}
              </span>
              <span className={styles.cardTagline}>{project.tagline}</span>
              <span className={styles.chips}>
                {project.stack.slice(0, 5).map((s) => (
                  <Chip key={s}>{s}</Chip>
                ))}
              </span>
            </Card>
          ))}
        </div>
      )}
    </div>
  );
};

export default ProjectsApp;
