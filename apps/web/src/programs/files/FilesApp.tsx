import {
  basename,
  isVfsError,
  join,
  uniqueName,
  type Stat,
  type VfsErrorCode,
} from '@portfolio/kernel';
import { ContextMenu, IconButton, SearchEntry, type MenuItem } from '@portfolio/ui';
import { useEffect, useState, type DragEvent, type KeyboardEvent } from 'react';
import { useStore } from 'zustand';
import {
  fileClipboard,
  isEditableTarget,
  isInsideDialog,
  TRASH_FILES_DIR,
  useDirectory,
  xdgDisplayName,
  type ProgramComponent,
} from '../sdk/index.ts';
import { FileGrid } from './FileGrid.tsx';
import { FileList } from './FileList.tsx';
import { createNavigation, matchesFilter, sortEntries } from './files-model.ts';
import { OpenWithDialog } from './OpenWithDialog.tsx';
import {
  dropItems,
  importDroppedFiles,
  isValidName,
  pastePaths,
  type FailureReason,
} from './operations.ts';
import { PathBar } from './PathBar.tsx';
import { Sidebar } from './Sidebar.tsx';
import { TrashView } from './TrashView.tsx';
import { draggedPaths, setDraggedPaths, useFileDrop } from './useFileDrop.ts';
import styles from './FilesApp.module.css';

type Menu = { x: number; y: number; item: Stat | null };

const FilesApp: ProgramComponent = ({ ctx }) => {
  const { t } = ctx;
  const [nav, setNav] = useState(() => createNavigation(ctx.args.path ?? ctx.home));
  const [view, setView] = useState<'grid' | 'list'>(ctx.formFactor === 'mobile' ? 'list' : 'grid');
  const [filter, setFilter] = useState<string | null>(null);
  const [selected, setSelected] = useState<ReadonlySet<string>>(new Set());
  const [anchor, setAnchor] = useState<string | null>(null);
  const [renaming, setRenaming] = useState<string | null>(null);
  const [menu, setMenu] = useState<Menu | null>(null);
  const [openWith, setOpenWith] = useState<Stat | null>(null);
  const [placesOpen, setPlacesOpen] = useState(false);
  // Held in state (not a ref) because menu items that use it are built during render.
  const [uploadInput, setUploadInput] = useState<HTMLInputElement | null>(null);
  const clipboard = useStore(fileClipboard.store);
  const { entries, error, loading } = useDirectory(ctx, nav.current);
  const inTrash = nav.current === `${ctx.home}/${TRASH_FILES_DIR}`;

  const title = xdgDisplayName(nav.current, ctx.home, t);
  useEffect(() => {
    ctx.window.setTitle(title);
  }, [ctx.window, title]);

  const visible = sortEntries(
    filter
      ? entries.filter((e) => matchesFilter(xdgDisplayName(e.path, ctx.home, t), filter))
      : entries,
    'name',
    'asc',
  );
  const selection = visible.filter((e) => selected.has(e.path));

  /** One notification summarising failures (grouped by the first error code). */
  const reportFailures = (
    failed: ReadonlyArray<{ code: VfsErrorCode; reason?: FailureReason }>,
  ) => {
    const first = failed[0];
    if (!first) return;
    ctx.notify({
      title: t('files.operationFailed', { count: failed.length }),
      body: first.reason === 'into-itself' ? t('files.intoItself') : t(`vfs.errors.${first.code}`),
      icon: 'dialog-warning-symbolic',
    });
  };

  const run = async (action: () => Promise<unknown>) => {
    try {
      await action();
    } catch (err) {
      if (!isVfsError(err)) throw err;
      reportFailures([err]);
    }
  };

  const navigate = (path: string) => {
    setNav((n) => n.go(path));
    setSelected(new Set());
    setFilter(null);
    setRenaming(null);
    setPlacesOpen(false);
  };

  const open = (stat: Stat) => {
    if (stat.kind === 'directory') {
      navigate(stat.path);
      return;
    }
    ctx.openPath(stat.path).catch(() => {
      setOpenWith(stat);
    });
  };

  const select = (stat: Stat, modifiers: { toggle: boolean; range: boolean }) => {
    if (modifiers.range && anchor) {
      const from = visible.findIndex((e) => e.path === anchor);
      const to = visible.findIndex((e) => e.path === stat.path);
      const [start, end] = from < to ? [from, to] : [to, from];
      setSelected(new Set(visible.slice(start, end + 1).map((e) => e.path)));
      return;
    }
    setAnchor(stat.path);
    setSelected((current) => {
      if (!modifiers.toggle) return new Set([stat.path]);
      const next = new Set(current);
      if (next.has(stat.path)) next.delete(stat.path);
      else next.add(stat.path);
      return next;
    });
  };

  const paste = async (targetDir: string, clip = fileClipboard.get()) => {
    if (!clip) return;
    const result = await pastePaths(ctx.fs, clip, targetDir);
    if (clip.mode === 'cut') fileClipboard.clear();
    reportFailures(result.failed);
  };

  const importFiles = async (files: readonly File[], targetDir: string) => {
    const result = await importDroppedFiles(ctx.fs, files, targetDir);
    reportFailures(result.failed);
  };

  const dropInto = (targetDir: string, transfer: DataTransfer, copy: boolean) => {
    const paths = draggedPaths(transfer);
    void dropItems(ctx.fs, ctx.trash, { paths, files: [...transfer.files] }, targetDir, copy).then(
      (result) => {
        reportFailures(result.failed);
      },
    );
  };

  const trashSelection = () =>
    run(async () => {
      for (const stat of selection) await ctx.trash.trash(stat.path);
      setSelected(new Set());
    });

  const rename = (stat: Stat, name: string) => {
    setRenaming(null);
    const trimmed = name.trim();
    if (trimmed === stat.name) return;
    if (!isValidName(trimmed)) {
      ctx.notify({ title: t('files.invalidName'), icon: 'dialog-warning-symbolic' });
      return;
    }
    void run(async () => {
      const target = join(nav.current, trimmed);
      await ctx.fs.rename(stat.path, target);
      setSelected(new Set([target]));
    });
  };

  const create = (kind: 'folder' | 'document') =>
    run(async () => {
      const base = kind === 'folder' ? t('files.newFolderName') : t('files.newDocumentName');
      const path = join(nav.current, await uniqueName(ctx.fs, nav.current, base));
      if (kind === 'folder') await ctx.fs.mkdir(path);
      else await ctx.fs.writeFile(path, '', { createOnly: true });
      setSelected(new Set([path]));
      setRenaming(path);
    });

  const copyOrCut = (mode: 'copy' | 'cut') => {
    if (selection.length > 0) fileClipboard.set({ mode, paths: selection.map((s) => s.path) });
  };

  const onKeyDown = (event: KeyboardEvent) => {
    // Text fields and dialogs keep their own keys (Delete, Ctrl+A/C/X/V edit text there).
    if (renaming || inTrash || isEditableTarget(event.target) || isInsideDialog(event.target))
      return;
    const ctrl = event.ctrlKey || event.metaKey;
    const key = event.key.toLowerCase();
    if (event.key === 'Delete') void trashSelection();
    else if (event.key === 'F2' && selection.length === 1 && selection[0])
      setRenaming(selection[0].path);
    else if (ctrl && event.shiftKey && key === 'n') void create('folder');
    else if (ctrl && key === 'a') setSelected(new Set(visible.map((e) => e.path)));
    else if (ctrl && key === 'c') copyOrCut('copy');
    else if (ctrl && key === 'x') copyOrCut('cut');
    else if (ctrl && key === 'v') void paste(nav.current);
    else return;
    event.preventDefault();
  };

  const itemMenu = (item: Stat): MenuItem[] => [
    {
      id: 'open',
      label: t('files.open'),
      onSelect: () => {
        open(item);
      },
    },
    ...(item.kind === 'file'
      ? [
          {
            id: 'openWith',
            label: t('files.openWith'),
            onSelect: () => {
              setOpenWith(item);
            },
          },
        ]
      : []),
    { type: 'separator' },
    {
      id: 'cut',
      label: t('files.cut'),
      icon: 'edit-cut-symbolic',
      shortcut: 'Ctrl+X',
      onSelect: () => {
        copyOrCut('cut');
      },
    },
    {
      id: 'copy',
      label: t('files.copy'),
      icon: 'edit-copy-symbolic',
      shortcut: 'Ctrl+C',
      onSelect: () => {
        copyOrCut('copy');
      },
    },
    {
      id: 'rename',
      label: t('files.rename'),
      shortcut: 'F2',
      disabled: selection.length > 1,
      onSelect: () => {
        setRenaming(item.path);
      },
    },
    { type: 'separator' },
    {
      id: 'trash',
      label: t('files.moveToTrash'),
      icon: 'user-trash-symbolic',
      shortcut: 'Delete',
      destructive: true,
      onSelect: () => void trashSelection(),
    },
  ];

  const backgroundMenu = (): MenuItem[] => [
    {
      id: 'folder',
      label: t('files.newFolder'),
      icon: 'folder-new-symbolic',
      shortcut: 'Ctrl+Shift+N',
      onSelect: () => void create('folder'),
    },
    {
      id: 'document',
      label: t('files.newDocument'),
      icon: 'document-new-symbolic',
      onSelect: () => void create('document'),
    },
    {
      id: 'upload',
      label: t('files.upload'),
      icon: 'document-open-symbolic',
      onSelect: openUpload,
    },
    { type: 'separator' },
    {
      id: 'paste',
      label: t('files.paste'),
      icon: 'edit-paste-symbolic',
      shortcut: 'Ctrl+V',
      disabled: !clipboard,
      onSelect: () => void paste(nav.current),
    },
    {
      id: 'all',
      label: t('files.selectAll'),
      icon: 'edit-select-all-symbolic',
      shortcut: 'Ctrl+A',
      onSelect: () => {
        setSelected(new Set(visible.map((e) => e.path)));
      },
    },
  ];

  function openUpload() {
    uploadInput?.click();
  }

  const contentDrop = useFileDrop((transfer, copy) => {
    dropInto(nav.current, transfer, copy);
  });

  const View = view === 'grid' ? FileGrid : FileList;
  const showSidebar = ctx.formFactor === 'desktop' || placesOpen;
  const cutPaths = new Set(clipboard?.mode === 'cut' ? clipboard.paths : []);

  return (
    <div className={styles.app} data-testid="files-app" onKeyDown={onKeyDown}>
      <div className={styles.toolbar}>
        {ctx.formFactor === 'mobile' && (
          <IconButton
            icon="open-menu-symbolic"
            label={t('files.showPlaces')}
            aria-expanded={placesOpen}
            onClick={() => {
              setPlacesOpen((o) => !o);
            }}
          />
        )}
        <IconButton
          icon="go-previous-symbolic"
          label={t('files.back')}
          disabled={!nav.canBack}
          onClick={() => {
            setNav((n) => n.back());
          }}
        />
        <IconButton
          icon="go-next-symbolic"
          label={t('files.forward')}
          disabled={!nav.canForward}
          onClick={() => {
            setNav((n) => n.forward());
          }}
        />
        {filter === null ? (
          <PathBar ctx={ctx} path={nav.current} onNavigate={navigate} />
        ) : (
          <div className={styles.search}>
            <SearchEntry value={filter} onChange={setFilter} label={t('files.search')} autoFocus />
          </div>
        )}
        <IconButton
          icon="system-search-symbolic"
          label={t('files.search')}
          aria-pressed={filter !== null}
          onClick={() => {
            setFilter((f) => (f === null ? '' : null));
          }}
        />
        <IconButton
          icon={view === 'grid' ? 'view-list-symbolic' : 'view-grid-symbolic'}
          label={view === 'grid' ? t('files.listView') : t('files.gridView')}
          onClick={() => {
            setView((v) => (v === 'grid' ? 'list' : 'grid'));
          }}
        />
      </div>
      <div className={styles.body}>
        {showSidebar && (
          <Sidebar ctx={ctx} current={nav.current} onNavigate={navigate} onDropInto={dropInto} />
        )}
        <main
          className={styles.content}
          data-testid="files-content"
          tabIndex={-1}
          data-drop-over={contentDrop.over}
          {...contentDrop.handlers}
          onClick={(event) => {
            if (event.target === event.currentTarget) setSelected(new Set());
          }}
          onContextMenu={(event) => {
            if (inTrash) return;
            event.preventDefault();
            setMenu({ x: event.clientX, y: event.clientY, item: null });
          }}
        >
          {inTrash ? (
            <TrashView ctx={ctx} />
          ) : error ? (
            <p className={styles.status}>{t(`vfs.errors.${error.code}`)}</p>
          ) : !loading && visible.length === 0 ? (
            <p className={styles.status}>{filter ? t('files.noResults') : t('files.empty')}</p>
          ) : (
            <View
              ctx={ctx}
              label={title}
              entries={visible}
              selected={selected}
              cutPaths={cutPaths}
              renaming={renaming}
              onRename={rename}
              onRenameCancel={() => {
                setRenaming(null);
              }}
              handlers={{
                onSelect: select,
                onOpen: open,
                onContextMenu: (stat, x, y) => {
                  if (!selected.has(stat.path)) setSelected(new Set([stat.path]));
                  setMenu({ x, y, item: stat });
                },
                onDragStart: (stat, event: DragEvent) => {
                  const paths = selected.has(stat.path)
                    ? selection.map((s) => s.path)
                    : [stat.path];
                  setDraggedPaths(event, paths);
                },
                onDropInto: (folder, transfer, copy) => {
                  dropInto(folder.path, transfer, copy);
                },
              }}
            />
          )}
        </main>
      </div>
      <footer className={styles.footer}>{t('files.itemCount', { count: visible.length })}</footer>
      <input
        ref={setUploadInput}
        type="file"
        multiple
        hidden
        data-testid="files-upload"
        onChange={(event) => {
          const files = [...(event.target.files ?? [])];
          event.target.value = '';
          void importFiles(files, nav.current);
        }}
      />
      {menu && (
        <ContextMenu
          items={menu.item ? itemMenu(menu.item) : backgroundMenu()}
          position={{ x: menu.x, y: menu.y }}
          onClose={() => {
            setMenu(null);
          }}
        />
      )}
      {openWith && (
        <OpenWithDialog
          ctx={ctx}
          path={openWith.path}
          name={basename(openWith.path)}
          onClose={() => {
            setOpenWith(null);
          }}
        />
      )}
    </div>
  );
};

export default FilesApp;
