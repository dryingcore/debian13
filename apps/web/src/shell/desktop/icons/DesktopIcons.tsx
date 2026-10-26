import { uniqueName, type Rect } from '@portfolio/kernel';
import { ContextMenu, type MenuItem } from '@portfolio/ui';
import { useEffect, useMemo, useRef, useState, type PointerEvent } from 'react';
import { useKernel, useSettings, useTranslator } from '../../../platform/hooks.ts';
import { TRASH_FILES_DIR, useDirectory } from '../../../programs/sdk/index.ts';
import { DesktopIcon } from './DesktopIcon.tsx';
import { buildDesktopItems, type DesktopItem } from './desktop-items.ts';
import {
  CELL_HEIGHT,
  cellAt,
  ICONS_CONFIG,
  layoutIcons,
  type Cell,
} from './desktop-icons-model.ts';
import styles from './DesktopIcons.module.css';
import { intersects, useRubberBand } from './useRubberBand.ts';

const PADDING = 12;
const DRAG_THRESHOLD = 4;

export function DesktopIcons({ area }: { area: Rect }) {
  const kernel = useKernel();
  const t = useTranslator();
  const locale = useSettings('region', 'locale');
  const desktopDir = `${kernel.home}/Desktop`;
  const fsCtx = useMemo(() => ({ fs: kernel.fs }), [kernel]);
  const { entries } = useDirectory(fsCtx, desktopDir);
  const trash = useDirectory(fsCtx, `${kernel.home}/${TRASH_FILES_DIR}`);
  const [items, setItems] = useState<DesktopItem[]>([]);
  const [saved, setSaved] = useState<Record<string, Cell>>({});
  const [selected, setSelected] = useState<ReadonlySet<string>>(new Set());
  const [menu, setMenu] = useState<{ x: number; y: number; item?: DesktopItem } | null>(null);
  const gridRef = useRef<HTMLDivElement>(null);
  const drag = useRef<{
    key: string;
    startX: number;
    startY: number;
    moved: boolean;
    element: HTMLElement;
  } | null>(null);
  const configPath = `${kernel.home}/${ICONS_CONFIG}`;

  useEffect(() => {
    let active = true;
    void buildDesktopItems(kernel, entries, trash.entries.length > 0, t, locale).then((built) => {
      if (active) setItems(built);
    });
    return () => {
      active = false;
    };
  }, [kernel, entries, trash.entries.length, t, locale]);

  useEffect(() => {
    kernel.fs.readText(configPath).then(
      (text) => {
        setSaved(JSON.parse(text) as Record<string, Cell>);
      },
      () => undefined,
    );
  }, [kernel, configPath]);

  const rows = Math.max(1, Math.floor((area.height - PADDING * 2) / CELL_HEIGHT));
  const layout = layoutIcons(
    items.map((i) => i.key),
    saved,
    rows,
  );

  const persist = async (next: Record<string, Cell>) => {
    setSaved(next);
    await kernel.fs.mkdir(`${kernel.home}/.config`, { recursive: true });
    await kernel.fs.writeFile(configPath, JSON.stringify(next));
  };

  const trashPaths = async (keys: Iterable<string>) => {
    for (const key of keys) {
      const path = items.find((i) => i.key === key)?.path;
      if (path) await kernel.trash.trash(path);
    }
    setSelected(new Set());
  };

  const { band, handlers: bandHandlers } = useRubberBand(
    (box) => {
      const hits = [
        ...(gridRef.current?.querySelectorAll<HTMLElement>('[data-testid="desktop-icon"]') ?? []),
      ]
        .filter((el) => intersects(box, el.getBoundingClientRect()))
        .map((el) => el.dataset['key'] ?? '');
      setSelected(new Set(hits));
    },
    () => {
      setSelected(new Set());
    },
  );

  const onIconPointerDown = (item: DesktopItem) => (event: PointerEvent<HTMLButtonElement>) => {
    if (event.button !== 0) return;
    if (event.ctrlKey || event.shiftKey || event.metaKey) {
      setSelected((s) => {
        const next = new Set(s);
        if (next.has(item.key)) next.delete(item.key);
        else next.add(item.key);
        return next;
      });
    } else if (!selected.has(item.key)) {
      setSelected(new Set([item.key]));
    }
    event.currentTarget.setPointerCapture(event.pointerId);
    drag.current = {
      key: item.key,
      startX: event.clientX,
      startY: event.clientY,
      moved: false,
      element: event.currentTarget,
    };
  };

  const onPointerMove = (event: PointerEvent) => {
    const state = drag.current;
    if (!state) return;
    const dx = event.clientX - state.startX;
    const dy = event.clientY - state.startY;
    if (!state.moved && Math.hypot(dx, dy) < DRAG_THRESHOLD) return;
    state.moved = true;
    state.element.style.transform = `translate(${String(dx)}px, ${String(dy)}px)`;
    state.element.style.zIndex = '10';
  };

  const onPointerUp = (event: PointerEvent) => {
    const state = drag.current;
    drag.current = null;
    if (!state?.moved) return;
    state.element.style.transform = '';
    state.element.style.zIndex = '';
    const grid = gridRef.current?.getBoundingClientRect();
    if (!grid) return;
    const target = cellAt({ x: event.clientX, y: event.clientY }, grid);
    const occupant = Object.entries(layout).find(
      ([, c]) => c.col === target.col && c.row === target.row,
    )?.[0];
    if (occupant === 'trash' && state.key !== 'trash') {
      void trashPaths(selected.has(state.key) ? selected : [state.key]);
      return;
    }
    if (occupant || target.row >= rows) return;
    void persist({ ...layout, [state.key]: target });
  };

  const backgroundMenu = (): MenuItem[] => {
    const items: MenuItem[] = [
      {
        id: 'folder',
        label: t('shell.desktop.newFolder'),
        icon: 'folder-new-symbolic',
        onSelect: () => {
          void uniqueName(kernel.fs, desktopDir, t('shell.desktop.newFolderName')).then((name) =>
            kernel.fs.mkdir(`${desktopDir}/${name}`),
          );
        },
      },
      {
        id: 'document',
        label: t('shell.desktop.newDocument'),
        icon: 'document-new-symbolic',
        onSelect: () => {
          void uniqueName(kernel.fs, desktopDir, t('shell.desktop.newDocumentName')).then((name) =>
            kernel.fs.writeFile(`${desktopDir}/${name}`, '', { createOnly: true }),
          );
        },
      },
    ];
    if (kernel.registry.get('settings') || kernel.registry.get('terminal'))
      items.push({ type: 'separator' });
    if (kernel.registry.get('settings')) {
      items.push({
        id: 'background',
        label: t('shell.desktop.changeBackground'),
        onSelect: () => void kernel.launch('settings', { path: 'appearance' }),
      });
    }
    if (kernel.registry.get('terminal')) {
      items.push({
        id: 'terminal',
        label: t('shell.desktop.openTerminal'),
        icon: 'utilities-terminal',
        onSelect: () => void kernel.launch('terminal', { path: desktopDir }),
      });
    }
    return items;
  };

  const itemMenu = (item: DesktopItem): MenuItem[] => {
    const entries: MenuItem[] = [
      { id: 'open', label: t('shell.desktop.open'), onSelect: () => void item.open() },
    ];
    if (item.path) {
      entries.push({
        id: 'trash',
        label: t('shell.desktop.moveToTrash'),
        icon: 'user-trash-symbolic',
        onSelect: () => void trashPaths(selected.has(item.key) ? selected : [item.key]),
      });
    }
    return entries;
  };

  return (
    <div
      className={styles.desktop}
      style={{ left: area.x, top: area.y, width: area.width, height: area.height }}
      role="listbox"
      aria-label={t('shell.desktop.label')}
      aria-multiselectable="true"
      tabIndex={0}
      {...bandHandlers}
      onContextMenu={(event) => {
        if (event.target !== event.currentTarget) return;
        event.preventDefault();
        setMenu({ x: event.clientX, y: event.clientY });
      }}
      onKeyDown={(event) => {
        if (event.key === 'Delete') void trashPaths(selected);
      }}
    >
      <div
        ref={gridRef}
        className={styles.grid}
        onPointerMove={onPointerMove}
        onPointerUp={onPointerUp}
      >
        {items.map((item) => {
          const cell = layout[item.key];
          if (!cell) return null;
          return (
            <DesktopIcon
              key={item.key}
              item={item}
              cell={cell}
              selected={selected.has(item.key)}
              onPointerDown={onIconPointerDown(item)}
              onOpen={() => void item.open()}
              onContextMenu={(x, y) => {
                if (!selected.has(item.key)) setSelected(new Set([item.key]));
                setMenu({ x, y, item });
              }}
            />
          );
        })}
      </div>
      {band && (
        <div
          className={styles.band}
          style={{
            left: band.x - area.x,
            top: band.y - area.y,
            width: band.width,
            height: band.height,
          }}
        />
      )}
      {menu && (
        <ContextMenu
          items={menu.item ? itemMenu(menu.item) : backgroundMenu()}
          position={{ x: menu.x, y: menu.y }}
          onClose={() => {
            setMenu(null);
          }}
        />
      )}
    </div>
  );
}
