import { useEffect, useRef, useState, type CSSProperties, type Ref } from 'react';
import { cx } from '../cx.ts';
import { Icon } from '../icons/Icon.tsx';
import type { IconName } from '../icons/registry.ts';
import styles from './Menu.module.css';

export type MenuItem =
  | {
      type?: 'item';
      id: string;
      label: string;
      icon?: IconName;
      shortcut?: string;
      disabled?: boolean;
      destructive?: boolean;
      onSelect: () => void;
    }
  | { type: 'separator' };

type ActionItem = Extract<MenuItem, { id: string }>;

export interface MenuProps {
  items: readonly MenuItem[];
  onClose: () => void;
  label?: string | undefined;
  className?: string | undefined;
  style?: CSSProperties | undefined;
  ref?: Ref<HTMLDivElement> | undefined;
}

const isAction = (item: MenuItem): item is ActionItem => item.type !== 'separator';

export function Menu({ items, onClose, label, className, style, ref }: MenuProps) {
  const containerRef = useRef<HTMLDivElement | null>(null);
  const itemRefs = useRef(new Map<number, HTMLButtonElement>());
  const [active, setActive] = useState(-1);
  const enabled = items.flatMap((item, index) => (isAction(item) && !item.disabled ? [index] : []));

  useEffect(() => {
    containerRef.current?.focus();
  }, []);

  useEffect(() => {
    if (active >= 0) itemRefs.current.get(active)?.focus();
  }, [active]);

  const select = (item: ActionItem) => {
    if (item.disabled) return;
    onClose();
    item.onSelect();
  };

  const move = (delta: number) => {
    if (enabled.length === 0) return;
    const position = enabled.indexOf(active);
    const next =
      position === -1
        ? delta > 0
          ? 0
          : enabled.length - 1
        : (position + delta + enabled.length) % enabled.length;
    setActive(enabled[next] ?? -1);
  };

  const typeAhead = (char: string) => {
    const start = Math.max(enabled.indexOf(active), -1);
    const ordered = [...enabled.slice(start + 1), ...enabled.slice(0, start + 1)];
    const match = ordered.find((index) => {
      const item = items[index];
      return item && isAction(item) && item.label.toLowerCase().startsWith(char.toLowerCase());
    });
    if (match !== undefined) setActive(match);
  };

  return (
    <div
      ref={(node) => {
        containerRef.current = node;
        if (typeof ref === 'function') ref(node);
        else if (ref) ref.current = node;
      }}
      role="menu"
      aria-label={label}
      tabIndex={-1}
      className={cx(styles.menu, className)}
      style={style}
      onKeyDown={(event) => {
        const item = items[active];
        if (event.key === 'ArrowDown') move(1);
        else if (event.key === 'ArrowUp') move(-1);
        else if (event.key === 'Home') setActive(enabled[0] ?? -1);
        else if (event.key === 'End') setActive(enabled.at(-1) ?? -1);
        else if ((event.key === 'Enter' || event.key === ' ') && item && isAction(item))
          select(item);
        else if (event.key === 'Escape') onClose();
        else if (event.key.length === 1 && /\S/.test(event.key)) typeAhead(event.key);
        else return;
        event.preventDefault();
        event.stopPropagation();
      }}
    >
      {items.map((item, index) =>
        isAction(item) ? (
          <button
            key={item.id}
            ref={(node) => {
              if (node) itemRefs.current.set(index, node);
              else itemRefs.current.delete(index);
            }}
            type="button"
            role="menuitem"
            tabIndex={-1}
            disabled={item.disabled}
            aria-disabled={item.disabled}
            data-destructive={item.destructive}
            className={styles.item}
            onClick={() => {
              select(item);
            }}
            onPointerEnter={() => {
              if (!item.disabled) setActive(index);
            }}
          >
            {item.icon && <Icon name={item.icon} />}
            <span className={styles.label}>{item.label}</span>
            {item.shortcut && <kbd className={styles.shortcut}>{item.shortcut}</kbd>}
          </button>
        ) : (
          <div key={`separator-${String(index)}`} role="separator" className={styles.separator} />
        ),
      )}
    </div>
  );
}
