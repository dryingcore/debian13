import { BoxedList, BoxedListRow, Switch } from '@portfolio/ui';
import { useSettingValue, type ProgramContext } from '../../sdk/index.ts';
import { OptionGroup, Section } from '../controls.tsx';

export function DockPage({ ctx }: { ctx: ProgramContext }) {
  const { t } = ctx;
  const size = useSettingValue(ctx, 'dock', 'size');
  const intellihide = useSettingValue(ctx, 'dock', 'intellihide');
  return (
    <>
      <Section title={t('settings.dock.size')}>
        <OptionGroup
          label={t('settings.dock.size')}
          value={size}
          onChange={(value) => void ctx.settings.set('dock', 'size', value)}
          options={(['small', 'medium', 'large'] as const).map((value) => ({
            value,
            label: t(`settings.dock.${value}`),
          }))}
        />
      </Section>
      <Section title={t('settings.pages.dock')}>
        <BoxedList>
          <BoxedListRow
            title={t('settings.dock.intellihide')}
            subtitle={t('settings.dock.intellihideHint')}
            suffix={
              <Switch
                checked={intellihide}
                label={t('settings.dock.intellihide')}
                onChange={(value) => void ctx.settings.set('dock', 'intellihide', value)}
              />
            }
          />
        </BoxedList>
      </Section>
    </>
  );
}
