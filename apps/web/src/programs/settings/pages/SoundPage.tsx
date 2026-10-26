import { BoxedList, BoxedListRow, Slider, Switch } from '@portfolio/ui';
import { useSettingValue, type ProgramContext } from '../../sdk/index.ts';
import { Section } from '../controls.tsx';

export function SoundPage({ ctx }: { ctx: ProgramContext }) {
  const { t } = ctx;
  const volume = useSettingValue(ctx, 'sound', 'volume');
  const muted = useSettingValue(ctx, 'sound', 'muted');
  return (
    <Section title={t('settings.pages.sound')}>
      <BoxedList>
        <BoxedListRow
          title={t('settings.sound.volume')}
          suffix={
            <Slider
              value={volume}
              min={0}
              max={100}
              step={5}
              label={t('settings.sound.volume')}
              onChange={(value) => void ctx.settings.set('sound', 'volume', value)}
            />
          }
        />
        <BoxedListRow
          title={t('settings.sound.mute')}
          suffix={
            <Switch
              checked={muted}
              label={t('settings.sound.mute')}
              onChange={(value) => void ctx.settings.set('sound', 'muted', value)}
            />
          }
        />
      </BoxedList>
    </Section>
  );
}
