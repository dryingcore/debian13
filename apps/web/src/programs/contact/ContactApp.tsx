import { BoxedList, BoxedListRow, IconButton } from '@portfolio/ui';
import { usePortfolio, type ProgramComponent } from '../sdk/index.ts';
import styles from './ContactApp.module.css';

const ContactApp: ProgramComponent = ({ ctx }) => {
  const { t } = ctx;
  const { profile } = usePortfolio(ctx);

  const copyEmail = () => {
    navigator.clipboard.writeText(profile.email).then(
      () => ctx.notify({ title: t('contact.emailCopied') }),
      () => ctx.notify({ title: t('contact.copyFailed'), icon: 'dialog-warning-symbolic' }),
    );
  };

  const external = (href: string, label: string) => (
    <a href={href} target="_blank" rel="noopener noreferrer">
      {label}
    </a>
  );

  return (
    <div className={styles.contact} data-testid="contact-app">
      <img className={styles.avatar} src={profile.avatarUrl} alt="" />
      <h1>{t('contact.title')}</h1>
      <p className={styles.intro}>{t('contact.intro')}</p>
      <BoxedList>
        <BoxedListRow
          title={t('contact.email')}
          suffix={
            <span className={styles.row}>
              <a href={`mailto:${profile.email}`}>{profile.email}</a>
              <IconButton
                icon="edit-copy-symbolic"
                label={t('contact.copyEmail')}
                onClick={copyEmail}
              />
            </span>
          }
        />
        <BoxedListRow
          title="LinkedIn"
          suffix={external(profile.links.linkedin, profile.links.linkedin.replace('https://', ''))}
        />
        <BoxedListRow
          title="GitHub"
          suffix={external(profile.links.github, profile.links.github.replace('https://', ''))}
        />
        <BoxedListRow title={t('contact.location')} suffix={<span>{profile.location}</span>} />
      </BoxedList>
    </div>
  );
};

export default ContactApp;
