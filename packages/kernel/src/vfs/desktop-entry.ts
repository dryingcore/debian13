import { VfsError } from './errors.ts';

export interface DesktopEntry {
  type: 'Application' | 'Link';
  name: string;
  /** Keyed by freedesktop locale (`pt_BR`). */
  localizedNames: Readonly<Record<string, string>>;
  icon: string;
  /** `app:<id>` for applications. */
  exec?: string;
  /** `file:///…` for links. */
  url?: string;
}

const SOURCE = '<desktop-entry>';

export function parseDesktopEntry(text: string): DesktopEntry {
  const fields = new Map<string, string>();
  let inGroup = false;
  let sawGroup = false;
  for (const raw of text.split('\n')) {
    const line = raw.trim();
    if (line === '' || line.startsWith('#')) continue;
    if (line.startsWith('[')) {
      inGroup = line === '[Desktop Entry]';
      sawGroup ||= inGroup;
      continue;
    }
    const eq = line.indexOf('=');
    if (inGroup && eq > 0) fields.set(line.slice(0, eq).trim(), line.slice(eq + 1).trim());
  }
  const type = fields.get('Type');
  const name = fields.get('Name');
  if (!sawGroup || (type !== 'Application' && type !== 'Link') || !name) {
    throw new VfsError('EINVAL', SOURCE);
  }
  const localizedNames: Record<string, string> = {};
  for (const [key, value] of fields) {
    const match = /^Name\[(.+)\]$/.exec(key);
    if (match?.[1]) localizedNames[match[1]] = value;
  }
  const entry: DesktopEntry = { type, name, localizedNames, icon: fields.get('Icon') ?? '' };
  const exec = fields.get('Exec');
  const url = fields.get('URL');
  if (exec !== undefined) entry.exec = exec;
  if (url !== undefined) entry.url = url;
  return entry;
}

/** `pt-BR` → `Name[pt_BR]`, then `Name[pt]`, then `Name`. */
export function desktopEntryName(entry: DesktopEntry, locale: string): string {
  const full = locale.replace('-', '_');
  const language = full.split('_')[0] ?? full;
  return entry.localizedNames[full] ?? entry.localizedNames[language] ?? entry.name;
}
