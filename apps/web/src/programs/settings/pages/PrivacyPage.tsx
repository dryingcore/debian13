import { BoxedList, BoxedListRow, Button, Dialog } from '@portfolio/ui';
import { useState } from 'react';
import type { ProgramContext } from '../../sdk/index.ts';
import { Section } from '../controls.tsx';

export function PrivacyPage({ ctx }: { ctx: ProgramContext }) {
  const { t } = ctx;
  const [confirm, setConfirm] = useState(false);
  const reset = async () => {
    await ctx.fs.reset();
    await ctx.settings.reset();
    window.location.reload();
  };
  return (
    <Section title={t('settings.pages.privacy')}>
      <BoxedList>
        <BoxedListRow
          title={t('settings.privacy.reset')}
          subtitle={t('settings.privacy.resetHint')}
          suffix={
            <Button
              variant="destructive"
              onClick={() => {
                setConfirm(true);
              }}
            >
              {t('settings.privacy.reset')}
            </Button>
          }
        />
      </BoxedList>
      <Dialog
        open={confirm}
        title={t('settings.privacy.resetConfirm')}
        onClose={() => {
          setConfirm(false);
        }}
        actions={[
          {
            label: t('common.cancel'),
            onClick: () => {
              setConfirm(false);
            },
          },
          {
            label: t('settings.privacy.reset'),
            variant: 'destructive',
            onClick: () => void reset(),
          },
        ]}
      >
        {t('settings.privacy.resetBody')}
      </Dialog>
    </Section>
  );
}
