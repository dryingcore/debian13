import { BoxedList, BoxedListRow, LOGOS } from '@portfolio/ui';
import { useSettingValue, type ProgramContext } from '../../sdk/index.ts';
import { OptionGroup, Section } from '../controls.tsx';
import styles from '../SettingsApp.module.css';
import { collectSystemInfo } from '../system-info.ts';

export function SystemPage({ ctx }: { ctx: ProgramContext }) {
  const { t } = ctx;
  const bootAnimation = useSettingValue(ctx, 'system', 'bootAnimation');
  const info = collectSystemInfo(
    navigator,
    { width: window.screen.width, height: window.screen.height },
    {
      version: String(import.meta.env['VITE_APP_VERSION'] ?? 'dev'),
      commit: String(import.meta.env['VITE_COMMIT'] ?? 'dev'),
    },
    t,
  );
  return (
    <>
      <Section title={t('settings.system.bootAnimation')}>
        <OptionGroup
          label={t('settings.system.bootAnimation')}
          value={bootAnimation}
          onChange={(value) => void ctx.settings.set('system', 'bootAnimation', value)}
          options={[
            { value: 'first-visit', label: t('settings.system.bootFirstVisit') },
            { value: 'always', label: t('settings.system.bootAlways') },
            { value: 'never', label: t('settings.system.bootNever') },
          ]}
        />
      </Section>
      <Section title={t('settings.system.about')}>
        <img src={LOGOS.debianText} alt="Debian" className={styles.aboutLogo} />
        <BoxedList label={t('settings.system.about')}>
          {info.map((row) => (
            <BoxedListRow
              key={row.label}
              title={row.label}
              suffix={<span className={styles.value}>{row.value}</span>}
            />
          ))}
        </BoxedList>
      </Section>
    </>
  );
}
