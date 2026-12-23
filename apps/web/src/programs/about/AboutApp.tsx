import { Button, Chip, IconButton, RichText } from '@portfolio/ui';
import { useEffect, useRef } from 'react';
import { usePortfolio, type ProgramComponent } from '../sdk/index.ts';
import { formatPeriod, sortTimeline } from './timeline.ts';
import styles from './AboutApp.module.css';

const AboutApp: ProgramComponent = ({ ctx }) => {
  const { t } = ctx;
  const portfolio = usePortfolio(ctx);
  const { profile } = portfolio;
  const timelineRef = useRef<HTMLOListElement>(null);

  useEffect(() => {
    const id = ctx.args.path;
    if (id)
      timelineRef.current
        ?.querySelector(`[data-id="${CSS.escape(id)}"]`)
        ?.scrollIntoView({ block: 'start' });
    // Every new launch brings a new args object, so asking for the same entry again scrolls too.
  }, [ctx.args]);

  const copyEmail = () => {
    void navigator.clipboard
      .writeText(profile.email)
      .then(() => ctx.notify({ title: t('about.emailCopied') }));
  };

  return (
    <div className={styles.about} data-testid="about-app">
      <header className={styles.header}>
        <img className={styles.avatar} src={profile.avatarUrl} alt="" />
        <div>
          <h1>{profile.displayName}</h1>
          <p className={styles.title}>{profile.title}</p>
          <p className={styles.location}>{profile.location}</p>
          <div className={styles.actions}>
            <Button variant="suggested" onClick={() => void ctx.launch('projects')}>
              {t('about.viewProjects')}
            </Button>
            <Button
              disabled={!portfolio.cvPath}
              onClick={() => portfolio.cvPath && void ctx.openPath(portfolio.cvPath)}
            >
              {portfolio.cvPath ? t('about.cv') : t('about.cvUnavailable')}
            </Button>
          </div>
        </div>
      </header>

      <section aria-labelledby="about-bio">
        <h2 id="about-bio">{t('about.bio')}</h2>
        <p className={styles.headline}>{portfolio.about.headline}</p>
        <RichText html={portfolio.about.html} />
      </section>

      <section aria-labelledby="about-skills">
        <h2 id="about-skills">{t('about.skills')}</h2>
        <dl className={styles.skills}>
          {portfolio.skills.map((group) => (
            <div key={group.area}>
              <dt>{group.area}</dt>
              <dd>
                {group.items.map((item) => (
                  <Chip key={item}>{item}</Chip>
                ))}
              </dd>
            </div>
          ))}
        </dl>
      </section>

      <section aria-labelledby="about-experience">
        <h2 id="about-experience">{t('about.experience')}</h2>
        <ol ref={timelineRef} className={styles.timeline}>
          {sortTimeline(portfolio.experience).map((item) => (
            <li key={item.id} data-id={item.id}>
              <p className={styles.period}>{formatPeriod(item.start, item.end, ctx.locale, t)}</p>
              <h3>
                {item.company} <span>· {item.role}</span>
              </h3>
              <p>{item.summary}</p>
              {item.highlights.length > 0 && (
                <ul>
                  {item.highlights.map((h) => (
                    <li key={h}>{h}</li>
                  ))}
                </ul>
              )}
              <div className={styles.stack}>
                {item.stack.map((s) => (
                  <Chip key={s}>{s}</Chip>
                ))}
              </div>
            </li>
          ))}
        </ol>
      </section>

      <section aria-labelledby="about-links">
        <h2 id="about-links">{t('about.links')}</h2>
        <ul className={styles.links}>
          <li>
            <a href={`mailto:${profile.email}`}>{profile.email}</a>
            <IconButton
              icon="edit-copy-symbolic"
              label={t('about.copyEmail')}
              onClick={copyEmail}
            />
          </li>
          <li>
            <a href={profile.links.linkedin} target="_blank" rel="noopener noreferrer">
              LinkedIn
            </a>
          </li>
          <li>
            <a href={profile.links.github} target="_blank" rel="noopener noreferrer">
              GitHub
            </a>
          </li>
        </ul>
      </section>
    </div>
  );
};

export default AboutApp;
