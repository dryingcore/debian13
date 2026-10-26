import type { Catalog } from '../translator.ts';

export const en: Catalog = {
  common: {
    ok: 'OK',
    cancel: 'Cancel',
  },
  xdg: {
    Home: 'Home',
    Desktop: 'Desktop',
    Documents: 'Documents',
    Projects: 'Projects',
    Pictures: 'Pictures',
    Games: 'Games',
    Trash: 'Trash',
  },
  shell: {
    window: {
      minimize: 'Minimize',
      maximize: 'Maximize',
      restore: 'Restore',
      close: 'Close',
      loading: 'Loading…',
      crashed: '{name} crashed',
      crashedBody: 'The rest of the system keeps working.',
      crashClose: 'Close',
      crashRestart: 'Restart',
    },
    session: {
      login: 'Log In',
      powerOn: 'Power On',
      unlockHint: 'Click or press a key to unlock',
      grubAdvanced: 'Advanced options for Debian GNU/Linux',
      grubFirmware: 'UEFI Firmware Settings',
      grubCountdown: 'The highlighted entry will be executed automatically in {seconds}s.',
      grubHelp: 'Use the ↑ and ↓ keys to select. Press Enter to boot.',
    },
    welcome: 'Welcome, {name}',
    storageUnavailable: {
      title: 'Storage unavailable',
      body: 'Your browser blocked local storage. Changes will not be saved.',
    },
  },
  files: {
    itemCount: { one: '{count} item', other: '{count} items' },
  },
};
