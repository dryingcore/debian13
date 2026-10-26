import { BoxedList, BoxedListRow, Switch } from '@portfolio/ui';
import { useSettingValue, type ProgramContext } from '../../sdk/index.ts';
import { OptionGroup, Section } from '../controls.tsx';

export function AccessibilityPage({ ctx }: { ctx: ProgramContext }) {
  const { t } = ctx;
  const reduceMotion = useSettingValue(ctx, 'accessibility', 'reduceMotion');
  const largeText = useSettingValue(ctx, 'accessibility', 'largeText');
  return (
    <>
      <Section title={t('settings.accessibility.reduceMotion')}>
        <OptionGroup
          label={t('settings.accessibility.reduceMotion')}
          value={reduceMotion}
          onChange={(value) => void ctx.settings.set('accessibility', 'reduceMotion', value)}
          options={[
            { value: 'system', label: t('settings.accessibility.reduceMotionSystem') },
            { value: 'on', label: t('settings.on') },
            { value: 'off', label: t('settings.off') },
          ]}
        />
      </Section>
      <Section title={t('settings.pages.accessibility')}>
        <BoxedList>
          <BoxedListRow
            title={t('settings.accessibility.largeText')}
            suffix={
              <Switch
                checked={largeText}
                label={t('settings.accessibility.largeText')}
                onChange={(value) => void ctx.settings.set('accessibility', 'largeText', value)}
              />
            }
          />
        </BoxedList>
      </Section>
    </>
  );
}
