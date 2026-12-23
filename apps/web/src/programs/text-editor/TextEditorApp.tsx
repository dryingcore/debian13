import { basename, dirname, join, uniqueName, type FileSystem, type Stat } from '@portfolio/kernel';
import { BoxedList, BoxedListRow, Button, cx, Dialog, IconButton } from '@portfolio/ui';
import { useEffect, useReducer, useState } from 'react';
import type { ProgramComponent } from '../sdk/index.ts';
import { CodeEditor } from './CodeEditor.tsx';
import { MarkdownPreview } from './MarkdownPreview.tsx';
import { initialTabs, isDirty, tabsReducer, type EditorTab } from './tabs-model.ts';
import styles from './TextEditorApp.module.css';

const TEXT_MIME = (mime: string) => mime.startsWith('text/') || mime === 'application/json';
const MAX_PICKER_FILES = 200;

async function textFiles(fs: FileSystem, dir: string, out: Stat[] = []): Promise<Stat[]> {
  for (const entry of await fs.readdir(dir).catch(() => [])) {
    if (out.length >= MAX_PICKER_FILES || entry.name.startsWith('.')) continue;
    if (entry.kind === 'directory') await textFiles(fs, entry.path, out);
    else if (TEXT_MIME(entry.mime)) out.push(entry);
  }
  return out;
}

const TextEditorApp: ProgramComponent = ({ ctx }) => {
  const { t } = ctx;
  const [state, dispatch] = useReducer(tabsReducer, initialTabs);
  const [preview, setPreview] = useState(false);
  const [picker, setPicker] = useState<Stat[] | null>(null);
  const [saveAs, setSaveAs] = useState<{ tab: EditorTab; name: string } | null>(null);
  const [closing, setClosing] = useState<EditorTab | null>(null);
  const active = state.tabs.find((tab) => tab.id === state.activeId) ?? null;

  const openFile = (path: string) => {
    ctx.fs.readText(path).then(
      (text) => {
        dispatch({ type: 'open', path, title: basename(path), text });
      },
      () =>
        ctx.notify({
          title: t('files.openFailed', { name: basename(path) }),
          icon: 'dialog-warning-symbolic',
        }),
    );
  };

  useEffect(() => {
    if (ctx.args.path) openFile(ctx.args.path);
    else dispatch({ type: 'new', title: t('textEditor.untitled') });
    // Initial document only.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  useEffect(() => {
    ctx.window.setTitle(
      active ? `${isDirty(active) ? '• ' : ''}${active.title}` : t('apps.textEditor.name'),
    );
  }, [ctx.window, active, t]);

  // Follow files changed elsewhere (e.g. by the Terminal); clean tabs reload, dirty ones keep edits.
  const watchedDirs = [
    ...new Set(state.tabs.flatMap((tab) => (tab.path ? [dirname(tab.path)] : []))),
  ]
    .sort()
    .join('|');
  useEffect(() => {
    const offs = watchedDirs
      .split('|')
      .filter(Boolean)
      .map((dir) =>
        ctx.fs.watch(dir, (change) => {
          if (change.kind !== 'update' && change.kind !== 'create') return;
          void ctx.fs.readText(change.path).then(
            (text) => {
              dispatch({ type: 'externalChange', path: change.path, text });
            },
            () => undefined,
          );
        }),
      );
    return () => {
      for (const off of offs) off();
    };
  }, [ctx.fs, watchedDirs]);

  const write = async (tab: EditorTab, path: string) => {
    try {
      const { text } = tab;
      await ctx.fs.writeFile(path, text);
      dispatch({ type: 'saved', id: tab.id, path, title: basename(path), text });
      ctx.notify({ title: t('textEditor.saved', { name: basename(path) }) });
    } catch {
      ctx.notify({
        title: t('textEditor.saveFailed', { name: basename(path) }),
        icon: 'dialog-warning-symbolic',
      });
    }
  };

  const save = (tab: EditorTab | null) => {
    if (!tab) return;
    if (tab.path) void write(tab, tab.path);
    else setSaveAs({ tab, name: `${tab.title}.txt` });
  };

  const requestClose = (tab: EditorTab) => {
    if (isDirty(tab)) setClosing(tab);
    else dispatch({ type: 'close', id: tab.id });
  };

  const showPicker = () => {
    void textFiles(ctx.fs, ctx.home).then(setPicker);
  };

  const isMarkdown = active?.title.toLowerCase().endsWith('.md') ?? false;

  return (
    <div
      className={styles.app}
      data-testid="text-editor"
      onKeyDown={(event) => {
        if (!(event.ctrlKey || event.metaKey)) return;
        const key = event.key.toLowerCase();
        if (key === 's') {
          event.preventDefault();
          if (event.shiftKey && active) setSaveAs({ tab: active, name: active.title });
          else save(active);
        } else if (key === 'n') {
          event.preventDefault();
          dispatch({ type: 'new', title: t('textEditor.untitled') });
        } else if (key === 'o') {
          event.preventDefault();
          showPicker();
        }
      }}
    >
      <div className={styles.toolbar}>
        <IconButton
          icon="document-new-symbolic"
          label={t('textEditor.new')}
          onClick={() => {
            dispatch({ type: 'new', title: t('textEditor.untitled') });
          }}
        />
        <IconButton
          icon="document-open-symbolic"
          label={t('textEditor.open')}
          onClick={showPicker}
        />
        <Button
          disabled={!active}
          onClick={() => {
            save(active);
          }}
        >
          {t('textEditor.save')}
        </Button>
        <Button
          variant="flat"
          disabled={!active}
          onClick={() => {
            if (active) setSaveAs({ tab: active, name: active.title });
          }}
        >
          {t('textEditor.saveAs')}
        </Button>
        <span className={styles.spacer} />
        {isMarkdown && (
          <Button
            variant="flat"
            aria-pressed={preview}
            onClick={() => {
              setPreview((p) => !p);
            }}
          >
            {t('textEditor.preview')}
          </Button>
        )}
      </div>
      <div className={styles.tabs}>
        {state.tabs.map((tab) => (
          <div
            key={tab.id}
            className={cx(styles.tab, tab.id === state.activeId && styles.activeTab)}
          >
            <button
              type="button"
              className={styles.tabButton}
              data-testid="editor-tab"
              aria-current={tab.id === state.activeId ? 'true' : undefined}
              onClick={() => {
                dispatch({ type: 'activate', id: tab.id });
              }}
            >
              {isDirty(tab) && (
                <span
                  className={styles.dirty}
                  title={t('textEditor.unsaved')}
                  aria-label={t('textEditor.unsaved')}
                />
              )}
              {tab.title}
            </button>
            <IconButton
              icon="window-close-symbolic"
              label={t('textEditor.closeTab')}
              size={12}
              onClick={() => {
                requestClose(tab);
              }}
            />
          </div>
        ))}
      </div>
      <div className={cx(styles.body, preview && isMarkdown && styles.split)}>
        {active ? (
          <>
            <CodeEditor
              docId={active.id}
              fileName={active.title}
              value={active.text}
              label={active.title}
              onChange={(text) => {
                dispatch({ type: 'edit', id: active.id, text });
              }}
            />
            {preview && isMarkdown && (
              <div className={styles.preview} data-testid="markdown-preview">
                <MarkdownPreview markdown={active.text} />
              </div>
            )}
          </>
        ) : (
          <p className={styles.empty}>{t('textEditor.empty')}</p>
        )}
      </div>

      <Dialog
        open={picker !== null}
        title={t('textEditor.openTitle')}
        onClose={() => {
          setPicker(null);
        }}
        actions={[
          {
            label: t('textEditor.cancel'),
            onClick: () => {
              setPicker(null);
            },
          },
        ]}
      >
        {picker?.length === 0 && <p>{t('textEditor.noFiles')}</p>}
        <div className={styles.picker}>
          <BoxedList>
            {picker?.map((file) => (
              <BoxedListRow
                key={file.path}
                title={file.name}
                subtitle={file.path.replace(ctx.home, '~')}
                onActivate={() => {
                  setPicker(null);
                  openFile(file.path);
                }}
              />
            ))}
          </BoxedList>
        </div>
      </Dialog>

      <Dialog
        open={saveAs !== null}
        title={t('textEditor.saveAsTitle')}
        onClose={() => {
          setSaveAs(null);
        }}
        actions={[
          {
            label: t('textEditor.cancel'),
            onClick: () => {
              setSaveAs(null);
            },
          },
          {
            label: t('textEditor.save'),
            variant: 'suggested',
            onClick: () => {
              if (!saveAs) return;
              const dir = saveAs.tab.path ? dirname(saveAs.tab.path) : `${ctx.home}/Documents`;
              const { tab, name } = saveAs;
              setSaveAs(null);
              void uniqueName(ctx.fs, dir, name.trim() || `${t('textEditor.untitled')}.txt`).then(
                (free) => write(tab, join(dir, free)),
              );
            },
          },
        ]}
      >
        <input
          className={styles.nameInput}
          aria-label={t('textEditor.fileName')}
          value={saveAs?.name ?? ''}
          onChange={(event) => {
            setSaveAs((s) => (s ? { ...s, name: event.target.value } : s));
          }}
        />
      </Dialog>

      <Dialog
        open={closing !== null}
        title={t('textEditor.discardTitle', { name: closing?.title ?? '' })}
        onClose={() => {
          setClosing(null);
        }}
        actions={[
          {
            label: t('textEditor.cancel'),
            onClick: () => {
              setClosing(null);
            },
          },
          {
            label: t('textEditor.discard'),
            variant: 'destructive',
            onClick: () => {
              if (closing) dispatch({ type: 'close', id: closing.id });
              setClosing(null);
            },
          },
        ]}
      >
        {t('textEditor.discardBody')}
      </Dialog>
    </div>
  );
};

export default TextEditorApp;
