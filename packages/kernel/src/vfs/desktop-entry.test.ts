import { describe, expect, it } from 'vitest';
import { desktopEntryName, parseDesktopEntry } from './desktop-entry.ts';

const text = `# comment
[Desktop Entry]
Type=Link
Name=Projects
Name[pt_BR]=Projetos
Icon=folder-projects
URL=file:///home/ana/Projects

[Other Group]
Name=Ignored
`;

describe('desktop entries', () => {
  it('parses the [Desktop Entry] group', () => {
    expect(parseDesktopEntry(text)).toEqual({
      type: 'Link',
      name: 'Projects',
      localizedNames: { pt_BR: 'Projetos' },
      icon: 'folder-projects',
      url: 'file:///home/ana/Projects',
    });
    expect(
      parseDesktopEntry('[Desktop Entry]\nType=Application\nName=Files\nIcon=x\nExec=app:files'),
    ).toMatchObject({
      type: 'Application',
      exec: 'app:files',
    });
  });

  it('rejects text without the group or with an unknown type', () => {
    expect(() => parseDesktopEntry('Name=x')).toThrow(expect.objectContaining({ code: 'EINVAL' }));
    expect(() => parseDesktopEntry('[Desktop Entry]\nType=Service\nName=x')).toThrow(
      expect.objectContaining({ code: 'EINVAL' }),
    );
  });

  it('picks the localized name with fallbacks', () => {
    const entry = parseDesktopEntry(text);
    expect(desktopEntryName(entry, 'pt-BR')).toBe('Projetos');
    expect(desktopEntryName(entry, 'en')).toBe('Projects');
  });
});
