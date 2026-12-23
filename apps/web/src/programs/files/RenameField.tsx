import { useEffect, useRef, useState } from 'react';
import styles from './RenameField.module.css';

/** Inline rename: Enter confirms, Escape (or blur without changes) cancels. Selects the stem. */
export function RenameField({
  initial,
  label,
  onConfirm,
  onCancel,
}: {
  initial: string;
  label: string;
  onConfirm: (name: string) => void;
  onCancel: () => void;
}) {
  const [value, setValue] = useState(initial);
  const ref = useRef<HTMLInputElement>(null);

  useEffect(() => {
    const input = ref.current;
    if (!input) return;
    input.focus();
    const dot = initial.lastIndexOf('.');
    input.setSelectionRange(0, dot > 0 ? dot : initial.length);
  }, [initial]);

  return (
    <input
      ref={ref}
      className={styles.field}
      aria-label={label}
      value={value}
      onChange={(event) => {
        setValue(event.target.value);
      }}
      onClick={(event) => {
        event.stopPropagation();
      }}
      onDoubleClick={(event) => {
        event.stopPropagation();
      }}
      onKeyDown={(event) => {
        event.stopPropagation();
        if (event.key === 'Enter') onConfirm(value);
        else if (event.key === 'Escape') onCancel();
      }}
      onBlur={() => {
        if (value === initial) onCancel();
        else onConfirm(value);
      }}
    />
  );
}
