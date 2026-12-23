import { basename, isVfsError } from '@portfolio/kernel';
import { IconButton } from '@portfolio/ui';
import type { PDFDocumentProxy } from 'pdfjs-dist';
import { useEffect, useRef, useState } from 'react';
import { usePortfolio, type ProgramComponent } from '../sdk/index.ts';
import { loadPdf } from './pdf.ts';
import { fitWidthScale, nextZoom, resolveZoom } from './zoom.ts';
import styles from './DocumentViewerApp.module.css';

type State =
  | { status: 'loading' }
  | { status: 'missing' }
  | { status: 'ready'; doc: PDFDocumentProxy; bytes: Uint8Array };

const DocumentViewerApp: ProgramComponent = ({ ctx }) => {
  const { t } = ctx;
  const { cvAvailable, cvPath } = usePortfolio(ctx);
  const path = ctx.args.path ?? null;
  const isCv = path !== null && path.endsWith('/Gabriel_Rocha_CV.pdf');
  const [state, setState] = useState<State>(path ? { status: 'loading' } : { status: 'missing' });
  const [page, setPage] = useState(1);
  const [scale, setScale] = useState<number | 'fit'>('fit');
  // Scale of the last fit-to-width render, so zoom steps start from what is on screen.
  const fitScale = useRef(1);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const viewportRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!path) return;
    ctx.window.setTitle(basename(path));
    let active = true;
    ctx.fs
      .readFile(path)
      .then(async (bytes) => ({ bytes, doc: await loadPdf(bytes) }))
      .then(
        ({ bytes, doc }) => {
          if (active) setState({ status: 'ready', doc, bytes });
        },
        (error: unknown) => {
          if (!active) return;
          if (!isVfsError(error)) console.error(error);
          setState({ status: 'missing' });
        },
      );
    return () => {
      active = false;
    };
  }, [ctx.fs, ctx.window, path]);

  useEffect(() => {
    if (state.status !== 'ready' || !canvasRef.current) return;
    let cancelled = false;
    let task: { cancel: () => void; promise: Promise<unknown> } | null = null;
    void state.doc.getPage(page).then((pdfPage) => {
      if (cancelled || !canvasRef.current) return;
      const base = pdfPage.getViewport({ scale: 1 });
      const width = (viewportRef.current?.clientWidth ?? base.width) - 32;
      fitScale.current = fitWidthScale(base.width, width);
      const effective = resolveZoom(scale, fitScale.current);
      const ratio = window.devicePixelRatio || 1;
      const viewport = pdfPage.getViewport({ scale: effective * ratio });
      const canvas = canvasRef.current;
      canvas.width = viewport.width;
      canvas.height = viewport.height;
      canvas.style.width = `${String(viewport.width / ratio)}px`;
      canvas.style.height = `${String(viewport.height / ratio)}px`;
      task = pdfPage.render({ canvas, viewport });
      task.promise.catch(() => undefined);
    });
    return () => {
      cancelled = true;
      task?.cancel();
    };
  }, [state, page, scale]);

  if (state.status === 'missing') {
    return (
      <div className={styles.message} data-testid="document-viewer" data-cv-available={cvAvailable}>
        <h2>
          {isCv || (!path && !cvPath)
            ? t('documentViewer.cvUnavailable')
            : t('documentViewer.unavailable')}
        </h2>
        {!path && <p>{t('documentViewer.noFile')}</p>}
      </div>
    );
  }

  const total = state.status === 'ready' ? state.doc.numPages : 0;
  // Read in the click handlers (not during render): the fit scale lives in a ref.
  const zoom = (dir: 1 | -1) => {
    setScale(nextZoom(resolveZoom(scale, fitScale.current), dir));
  };
  const download = () => {
    if (state.status !== 'ready' || !path) return;
    const url = URL.createObjectURL(new Blob([state.bytes.slice()], { type: 'application/pdf' }));
    const anchor = document.createElement('a');
    anchor.href = url;
    anchor.download = basename(path);
    anchor.click();
    setTimeout(() => {
      URL.revokeObjectURL(url);
    }, 1000);
  };

  return (
    <div className={styles.viewer} data-testid="document-viewer" data-cv-available={cvAvailable}>
      <div className={styles.toolbar}>
        <IconButton
          icon="go-previous-symbolic"
          label={t('documentViewer.previous')}
          disabled={page <= 1}
          onClick={() => {
            setPage((p) => p - 1);
          }}
        />
        <span aria-live="polite">{total > 0 && t('documentViewer.page', { page, total })}</span>
        <IconButton
          icon="go-next-symbolic"
          label={t('documentViewer.next')}
          disabled={page >= total}
          onClick={() => {
            setPage((p) => p + 1);
          }}
        />
        <span className={styles.spacer} />
        <IconButton
          icon="pan-start-symbolic"
          label={t('documentViewer.zoomOut')}
          onClick={() => {
            zoom(-1);
          }}
        />
        <button
          type="button"
          className={styles.fit}
          onClick={() => {
            setScale('fit');
          }}
        >
          {scale === 'fit' ? t('documentViewer.fitWidth') : `${String(Math.round(scale * 100))}%`}
        </button>
        <IconButton
          icon="pan-end-symbolic"
          label={t('documentViewer.zoomIn')}
          onClick={() => {
            zoom(1);
          }}
        />
        <IconButton
          icon="document-open-symbolic"
          label={t('documentViewer.download')}
          disabled={state.status !== 'ready'}
          onClick={download}
        />
      </div>
      <div ref={viewportRef} className={styles.pages}>
        {state.status === 'loading' ? (
          <p role="status">{t('documentViewer.loading')}</p>
        ) : (
          <canvas
            ref={canvasRef}
            className={styles.page}
            data-testid="pdf-page"
            aria-label={t('documentViewer.page', { page, total })}
          />
        )}
      </div>
    </div>
  );
};

export default DocumentViewerApp;
