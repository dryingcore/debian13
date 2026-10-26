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
    welcome: 'Welcome, {name}',
  },
  files: {
    itemCount: { one: '{count} item', other: '{count} items' },
  },
};
