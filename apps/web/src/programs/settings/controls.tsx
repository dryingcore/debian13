import { cx } from '@portfolio/ui';
import type { ReactNode } from 'react';
import styles from './SettingsApp.module.css';

export interface Option<T extends string> {
  value: T;
  label: string;
  /** Optional custom rendering (e.g. a colour swatch); `label` stays the accessible name. */
  render?: ReactNode;
}

/** Single-choice group with radio semantics (arrow keys move, like libadwaita toggle groups). */
export function OptionGroup<T extends string>({
  label,
  value,
  options,
  onChange,
  variant = 'buttons',
}: {
  label: string;
  value: T;
  options: ReadonlyArray<Option<T>>;
  onChange: (value: T) => void;
  variant?: 'buttons' | 'swatches' | 'cards';
}) {
  return (
    <div role="radiogroup" aria-label={label} className={cx(styles.group, styles[variant])}>
      {options.map((option, index) => (
        <button
          key={option.value}
          type="button"
          role="radio"
          aria-checked={option.value === value}
          aria-label={option.render ? option.label : undefined}
          tabIndex={option.value === value ? 0 : -1}
          className={styles.option}
          onClick={() => {
            onChange(option.value);
          }}
          onKeyDown={(event) => {
            const delta =
              event.key === 'ArrowRight' || event.key === 'ArrowDown'
                ? 1
                : event.key === 'ArrowLeft' || event.key === 'ArrowUp'
                  ? -1
                  : 0;
            if (!delta) return;
            event.preventDefault();
            const target = (index + delta + options.length) % options.length;
            const next = options[target];
            if (!next) return;
            onChange(next.value);
            // Radiogroup pattern: focus follows the checked radio, so the next arrow continues.
            const radios =
              event.currentTarget.parentElement?.querySelectorAll<HTMLElement>('[role="radio"]');
            radios?.[target]?.focus();
          }}
        >
          {option.render ?? option.label}
        </button>
      ))}
    </div>
  );
}

export function Section({ title, children }: { title: string; children: ReactNode }) {
  return (
    <section className={styles.section}>
      <h3>{title}</h3>
      {children}
    </section>
  );
}
