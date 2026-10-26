import { Icon } from '../icons/Icon.tsx';
import styles from './SearchEntry.module.css';

export interface SearchEntryProps {
  value: string;
  onChange: (value: string) => void;
  placeholder?: string;
  label: string;
  autoFocus?: boolean;
  onKeyDown?: (event: React.KeyboardEvent<HTMLInputElement>) => void;
}

export function SearchEntry({
  value,
  onChange,
  placeholder,
  label,
  autoFocus,
  onKeyDown,
}: SearchEntryProps) {
  return (
    <label className={styles.entry}>
      <Icon name="system-search-symbolic" />
      <input
        type="search"
        aria-label={label}
        value={value}
        placeholder={placeholder}
        autoFocus={autoFocus}
        onKeyDown={onKeyDown}
        onChange={(event) => {
          onChange(event.target.value);
        }}
      />
    </label>
  );
}
