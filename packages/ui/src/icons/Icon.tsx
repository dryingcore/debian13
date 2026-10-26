import { cx } from '../cx.ts';
import type { CSSProperties } from 'react';
import { iconUrl, isSymbolic, type IconName } from './registry.ts';
import styles from './Icon.module.css';

export interface IconProps {
  name: IconName;
  /** Pixels. Symbolic icons default to 16, full-color icons to 48. */
  size?: number;
  /** Accessible name; omit for decorative icons. */
  label?: string;
  className?: string;
}

export function Icon({ name, size, label, className }: IconProps) {
  const url = iconUrl(name);
  const a11y = label ? { role: 'img', 'aria-label': label } : { 'aria-hidden': true };
  if (isSymbolic(name)) {
    const px = size ?? 16;
    const style = {
      width: px,
      height: px,
      maskImage: `url("${url}")`,
      WebkitMaskImage: `url("${url}")`,
    } as CSSProperties;
    return <span {...a11y} className={cx(styles.symbolic, className)} style={style} />;
  }
  const px = size ?? 48;
  return (
    <img
      {...a11y}
      alt={label ?? ''}
      src={url}
      width={px}
      height={px}
      className={className}
      draggable={false}
    />
  );
}
