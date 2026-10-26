import { ACCENT_IDS, type AccentId, type Stat } from '@portfolio/kernel';
import { ACCENTS, Button, cx } from '@portfolio/ui';
import { useEffect, useState } from 'react';
import {
  BUILTIN_WALLPAPERS,
  useFileUrl,
  useSettingValue,
  wallpaperPath,
  type ProgramContext,
} from '../../sdk/index.ts';
import { OptionGroup, Section } from '../controls.tsx';
import styles from '../SettingsApp.module.css';

function Thumbnail({
  ctx,
  path,
  label,
  active,
  onPick,
}: {
  ctx: ProgramContext;
  path: string;
  label: string;
  active: boolean;
  onPick: () => void;
}) {
  const url = useFileUrl(ctx, path);
  return (
    <button
      type="button"
      className={cx(styles.thumb, active && styles.thumbActive)}
      aria-label={label}
      aria-pressed={active}
      onClick={onPick}
    >
      {url && <img src={url} alt="" />}
    </button>
  );
}

const isImage = (stat: Stat) => stat.kind === 'file' && stat.mime.startsWith('image/');

async function findImages(ctx: ProgramContext, dir: string): Promise<Stat[]> {
  const found: Stat[] = [];
  for (const entry of await ctx.fs.readdir(dir).catch(() => [])) {
    if (entry.kind === 'directory') found.push(...(await findImages(ctx, entry.path)));
    else if (isImage(entry)) found.push(entry);
  }
  return found;
}

export function AppearancePage({ ctx }: { ctx: ProgramContext }) {
  const { t } = ctx;
  const theme = useSettingValue(ctx, 'appearance', 'theme');
  const accent = useSettingValue(ctx, 'appearance', 'accent');
  const wallpaper = useSettingValue(ctx, 'appearance', 'wallpaper');
  const [images, setImages] = useState<Stat[] | null>(null);
  const [choosing, setChoosing] = useState(false);

  useEffect(() => {
    if (!choosing) return;
    let active = true;
    void findImages(ctx, `${ctx.home}/Pictures`).then((found) => {
      if (active) setImages(found.filter((s) => !s.path.includes('/Wallpapers/')));
    });
    return () => {
      active = false;
    };
  }, [ctx, choosing]);

  const setWallpaper = (value: string) => void ctx.settings.set('appearance', 'wallpaper', value);

  return (
    <>
      <Section title={t('settings.appearance.style')}>
        <OptionGroup
          label={t('settings.appearance.style')}
          variant="cards"
          value={theme}
          onChange={(value) => void ctx.settings.set('appearance', 'theme', value)}
          options={(['light', 'dark', 'auto'] as const).map((value) => ({
            value,
            label: t(`settings.appearance.${value}`),
            render: (
              <>
                <span
                  className={cx(styles.preview, styles[`preview-${value}`])}
                  aria-hidden="true"
                />
                <span>{t(`settings.appearance.${value}`)}</span>
              </>
            ),
          }))}
        />
      </Section>
      <Section title={t('settings.appearance.accent')}>
        <OptionGroup<AccentId>
          label={t('settings.appearance.accent')}
          variant="swatches"
          value={accent}
          onChange={(value) => void ctx.settings.set('appearance', 'accent', value)}
          options={ACCENT_IDS.map((value) => ({
            value,
            label: t(`settings.accents.${value}`),
            render: <span className={styles.swatch} style={{ background: ACCENTS[value].bg }} />,
          }))}
        />
      </Section>
      <Section title={t('settings.appearance.background')}>
        <div className={styles.thumbs}>
          {BUILTIN_WALLPAPERS.map((id) => (
            <Thumbnail
              key={id}
              ctx={ctx}
              path={wallpaperPath(`builtin:${id}`, 'desktop', ctx.home)}
              label={t(`settings.appearance.wallpapers.${id}`)}
              active={wallpaper === `builtin:${id}`}
              onPick={() => {
                setWallpaper(`builtin:${id}`);
              }}
            />
          ))}
          {images?.map((image) => (
            <Thumbnail
              key={image.path}
              ctx={ctx}
              path={image.path}
              label={image.name}
              active={wallpaper === image.path}
              onPick={() => {
                setWallpaper(image.path);
              }}
            />
          ))}
        </div>
        {!choosing && (
          <Button
            onClick={() => {
              setChoosing(true);
            }}
          >
            {t('settings.appearance.chooseImage')}
          </Button>
        )}
        {choosing && images?.length === 0 && (
          <p className={styles.hint}>{t('settings.appearance.noImages')}</p>
        )}
      </Section>
    </>
  );
}
