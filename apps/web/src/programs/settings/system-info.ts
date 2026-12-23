import type { Translator } from '@portfolio/i18n';

export interface SystemInfoRow {
  label: string;
  value: string;
}

export type NavigatorInfo = Pick<Navigator, 'userAgent' | 'hardwareConcurrency' | 'language'> & {
  /** Chromium-only, in GB. */
  deviceMemory?: number;
};

export function browserFamily(userAgent: string): 'Edge' | 'Firefox' | 'Chrome' | 'Safari' | null {
  if (/Edg\//.test(userAgent)) return 'Edge';
  if (/Firefox\//.test(userAgent)) return 'Firefox';
  if (/Chrome\//.test(userAgent)) return 'Chrome';
  if (/Safari\//.test(userAgent)) return 'Safari';
  return null;
}

/** "About" rows: the Debian identity plus the visitor's real browser/device as the "hardware". */
export function collectSystemInfo(
  nav: NavigatorInfo,
  screen: { width: number; height: number },
  build: { version: string; commit: string },
  t: Translator,
): SystemInfoRow[] {
  return [
    { label: t('settings.system.osName'), value: 'Debian GNU/Linux 13 (trixie)' },
    { label: t('settings.system.gnomeVersion'), value: '48' },
    {
      label: t('settings.system.processor'),
      value: t('settings.system.cores', { count: nav.hardwareConcurrency }),
    },
    {
      label: t('settings.system.memory'),
      value: nav.deviceMemory ? `${String(nav.deviceMemory)} GB` : '—',
    },
    {
      label: t('settings.system.screen'),
      value: `${String(screen.width)} × ${String(screen.height)}`,
    },
    {
      label: t('settings.system.browser'),
      value: browserFamily(nav.userAgent) ?? t('settings.system.otherBrowser'),
    },
    { label: t('settings.system.portfolioVersion'), value: `${build.version} (${build.commit})` },
  ];
}
