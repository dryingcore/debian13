export type AccentId =
  'debian' | 'blue' | 'teal' | 'green' | 'yellow' | 'orange' | 'purple' | 'pink' | 'slate';

/** Debian red plus the GNOME 47 accent palette. */
export const ACCENTS: Readonly<Record<AccentId, { bg: string; fg: string }>> = {
  debian: { bg: '#D70A53', fg: '#ffffff' },
  blue: { bg: '#3584e4', fg: '#ffffff' },
  teal: { bg: '#2190a4', fg: '#ffffff' },
  green: { bg: '#3a944a', fg: '#ffffff' },
  yellow: { bg: '#c88800', fg: '#ffffff' },
  orange: { bg: '#ed5b00', fg: '#ffffff' },
  purple: { bg: '#9141ac', fg: '#ffffff' },
  pink: { bg: '#d56199', fg: '#ffffff' },
  slate: { bg: '#6f8396', fg: '#ffffff' },
};
