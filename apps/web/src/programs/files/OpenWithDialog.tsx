import type { AppManifest } from '@portfolio/kernel';
import { BoxedList, BoxedListRow, Dialog, Icon, isIconName } from '@portfolio/ui';
import { useEffect, useState } from 'react';
import type { ProgramContext } from '../sdk/index.ts';

/** Lists the apps able to open `path`; picking one launches it with the file. */
export function OpenWithDialog({
  ctx,
  path,
  name,
  onClose,
}: {
  ctx: ProgramContext;
  path: string;
  name: string;
  onClose: () => void;
}) {
  const [apps, setApps] = useState<readonly AppManifest[] | null>(null);

  useEffect(() => {
    let active = true;
    ctx.appsForPath(path).then(
      (found) => {
        if (active) setApps(found);
      },
      () => {
        if (active) setApps([]);
      },
    );
    return () => {
      active = false;
    };
  }, [ctx, path]);

  return (
    <Dialog
      open
      title={ctx.t('files.openWithTitle', { name })}
      onClose={onClose}
      actions={[{ label: ctx.t('common.cancel'), onClick: onClose }]}
    >
      {apps && apps.length === 0 && <p>{ctx.t('files.noAppsForFile')}</p>}
      {apps && apps.length > 0 && (
        <BoxedList>
          {apps.map((app) => (
            <BoxedListRow
              key={app.id}
              title={ctx.t(app.nameKey as Parameters<typeof ctx.t>[0])}
              prefix={isIconName(app.icon) ? <Icon name={app.icon} size={32} /> : undefined}
              onActivate={() => {
                onClose();
                void ctx.launch(app.id, { path });
              }}
            />
          ))}
        </BoxedList>
      )}
    </Dialog>
  );
}
