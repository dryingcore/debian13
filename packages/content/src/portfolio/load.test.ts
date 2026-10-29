import { fileURLToPath } from 'node:url';
import { describe, expect, it } from 'vitest';
import { ContentError, loadPortfolio, renderMarkdown } from './load.ts';

const fixture = (name: string) => fileURLToPath(new URL(`./__fixtures__/${name}`, import.meta.url));

describe('loadPortfolio', () => {
  it('loads both locales with sanitized HTML', () => {
    const portfolio = loadPortfolio(fixture('valid'));
    expect(portfolio.cvAvailable).toBe(false);
    const pt = portfolio.locales['pt-BR'];
    expect(pt.about.headline).toBe('Engenheiro de software');
    expect(pt.experience.map((e) => e.id)).toEqual(['acme', 'beta']);
    expect(pt.projects).toHaveLength(1);
    expect(pt.projects[0]).toMatchObject({ slug: 'demo', links: { demo: null, code: null } });
    expect(pt.projects[0]?.html).toContain('<strong>projeto</strong>');
    expect(pt.projects[0]?.html).not.toContain('<script');
    expect(portfolio.locales.en.about.html).toContain('<strong>build</strong>');
  });

  it('fails when a locale file is missing', () => {
    expect(() => loadPortfolio(fixture('missing-locale'))).toThrow(ContentError);
    expect(() => loadPortfolio(fixture('missing-locale'))).toThrow(/about\.en\.md/);
  });

  it('fails when locale-independent project fields diverge', () => {
    expect(() => loadPortfolio(fixture('divergent'))).toThrow(/demo/);
  });
});

it('renders markdown with safe external links', () => {
  const html = renderMarkdown('[x](https://a.b)<script>1</script>');
  expect(html).toContain('rel="noopener noreferrer"');
  expect(html).toContain('target="_blank"');
  expect(html).not.toContain('<script');
});
