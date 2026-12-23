import { useSettingValue, type ProgramContext } from '../../sdk/index.ts';
import { OptionGroup, Section } from '../controls.tsx';
import styles from '../SettingsApp.module.css';

/** Each language is listed by its own name, so it is recognisable whatever the current one is. */
const LANGUAGES = [
  { value: 'pt-BR', label: 'Português (Brasil)' },
  { value: 'en', label: 'English' },
] as const;

export function RegionPage({ ctx }: { ctx: ProgramContext }) {
  const { t } = ctx;
  const locale = useSettingValue(ctx, 'region', 'locale');
  return (
    <Section title={t('settings.region.language')}>
      <p className={styles.hint}>{t('settings.region.languageHint')}</p>
      <OptionGroup
        label={t('settings.region.language')}
        value={locale}
        onChange={(value) => void ctx.settings.set('region', 'locale', value)}
        options={LANGUAGES}
      />
    </Section>
  );
}
