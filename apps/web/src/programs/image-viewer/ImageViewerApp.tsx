import { basename, dirname } from '@portfolio/kernel';
import { Button, IconButton } from '@portfolio/ui';
import { useEffect, useRef, useState, type WheelEvent } from 'react';
import { useDirectory, useFileUrl, type ProgramComponent } from '../sdk/index.ts';
import { fitRatio, siblingImages, step, zoomFrom } from './gallery.ts';
import styles from './ImageViewerApp.module.css';

const ImageViewerApp: ProgramComponent = ({ ctx }) => {
  const { t } = ctx;
  const [path, setPath] = useState<string | null>(ctx.args.path ?? null);
  const [zoom, setZoom] = useState<number | 'fit'>('fit');
  const imageRef = useRef<HTMLImageElement>(null);
  const fitScale = useRef(1);
  const folder = path ? dirname(path) : ctx.home;
  const { entries } = useDirectory(ctx, folder);
  const url = useFileUrl(ctx, path);
  const { list, index } = path ? siblingImages(entries, path) : { list: [], index: 0 };

  useEffect(() => {
    if (path) ctx.window.setTitle(basename(path));
  }, [ctx.window, path]);

  const go = (dir: 1 | -1) => {
    if (list.length < 2) return;
    setPath(list[step(index, list.length, dir)] ?? path);
    setZoom('fit');
  };
  const zoomBy = (factor: number) => {
    // Measure only while fitted: once scaled, the layout width is the natural width again.
    const image = imageRef.current;
    if (zoom === 'fit' && image) {
      fitScale.current = fitRatio({
        shownWidth: image.clientWidth,
        naturalWidth: image.naturalWidth,
      });
    }
    const fit = fitScale.current;
    setZoom((z) => zoomFrom(z, fit, factor));
  };

  if (!path) {
    return (
      <div className={styles.message} data-testid="image-viewer">
        <p>{t('imageViewer.noFile')}</p>
      </div>
    );
  }

  return (
    <div
      className={styles.viewer}
      data-testid="image-viewer"
      tabIndex={-1}
      onKeyDown={(event) => {
        if (event.key === 'ArrowRight') go(1);
        else if (event.key === 'ArrowLeft') go(-1);
      }}
    >
      <div className={styles.toolbar}>
        <IconButton
          icon="go-previous-symbolic"
          label={t('imageViewer.previous')}
          disabled={list.length < 2}
          onClick={() => {
            go(-1);
          }}
        />
        <IconButton
          icon="go-next-symbolic"
          label={t('imageViewer.next')}
          disabled={list.length < 2}
          onClick={() => {
            go(1);
          }}
        />
        <span className={styles.spacer} />
        <IconButton
          icon="pan-start-symbolic"
          label={t('imageViewer.zoomOut')}
          onClick={() => {
            zoomBy(1 / 1.25);
          }}
        />
        <button
          type="button"
          className={styles.fit}
          onClick={() => {
            setZoom('fit');
          }}
        >
          {zoom === 'fit' ? t('imageViewer.fit') : `${String(Math.round(zoom * 100))}%`}
        </button>
        <IconButton
          icon="pan-end-symbolic"
          label={t('imageViewer.zoomIn')}
          onClick={() => {
            zoomBy(1.25);
          }}
        />
        <Button
          onClick={() => {
            void ctx.settings
              .set('appearance', 'wallpaper', path)
              .then(() => ctx.notify({ title: t('imageViewer.backgroundSet') }));
          }}
        >
          {t('imageViewer.setBackground')}
        </Button>
      </div>
      <div
        className={styles.stage}
        onWheel={(event: WheelEvent) => {
          if (!event.ctrlKey) return;
          event.preventDefault();
          zoomBy(event.deltaY < 0 ? 1.1 : 1 / 1.1);
        }}
      >
        {url ? (
          <img
            src={url}
            alt={basename(path)}
            ref={imageRef}
            data-testid="image-viewer-image"
            className={zoom === 'fit' ? styles.fitImage : undefined}
            style={zoom === 'fit' ? undefined : { transform: `scale(${String(zoom)})` }}
            draggable={false}
          />
        ) : (
          <p className={styles.message}>{t('imageViewer.unavailable')}</p>
        )}
      </div>
    </div>
  );
};

export default ImageViewerApp;
