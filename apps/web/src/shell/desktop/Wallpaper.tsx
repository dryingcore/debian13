import { useEffect, useState } from 'react';
import { useFormFactor } from '../../platform/form-factor.ts';
import { useKernel, useSettings } from '../../platform/hooks.ts';
import { resolveWallpaper } from '../common/wallpaper.ts';
import styles from './Wallpaper.module.css';

export function Wallpaper() {
  const kernel = useKernel();
  const value = useSettings('appearance', 'wallpaper');
  const formFactor = useFormFactor();
  const [url, setUrl] = useState('');

  useEffect(() => {
    let current = '';
    let active = true;
    void resolveWallpaper(value, formFactor, kernel.fs, kernel.home).then((resolved) => {
      if (active) {
        current = resolved.url;
        setUrl(resolved.url);
      } else if (resolved.url) URL.revokeObjectURL(resolved.url);
    });
    return () => {
      active = false;
      if (current) URL.revokeObjectURL(current);
    };
  }, [value, formFactor, kernel]);

  return (
    <div
      className={styles.wallpaper}
      data-testid="wallpaper"
      style={url ? { backgroundImage: `url("${url}")` } : undefined}
    />
  );
}
