import { existsSync, readdirSync, readFileSync, statSync } from 'node:fs';
import { join } from 'node:path';
import * as v from 'valibot';
import { parse as parseYaml } from 'yaml';
import { renderMarkdown } from './markdown.ts';
import {
  AboutFrontmatterSchema,
  CV_FILE,
  ExperienceSchema,
  LOCALE_SUFFIX,
  ProjectFrontmatterSchema,
  SkillsSchema,
  type Locale,
  type Portfolio,
  type PortfolioLocale,
  type Project,
} from './schema.ts';

export { renderMarkdown };

export class ContentError extends Error {
  constructor(message: string) {
    super(message);
    this.name = 'ContentError';
  }
}

const LOCALES: readonly Locale[] = ['pt-BR', 'en'];

function readRequired(path: string, label: string): string {
  if (!existsSync(path)) throw new ContentError(`Missing content file: ${label}`);
  return readFileSync(path, 'utf8');
}

function validate<S extends v.GenericSchema>(
  schema: S,
  data: unknown,
  label: string,
): v.InferOutput<S> {
  const result = v.safeParse(schema, data);
  if (!result.success) {
    const [issue] = result.issues;
    const where = issue.path?.map((p) => String(p.key)).join('.') ?? '';
    throw new ContentError(`Invalid ${label}${where ? ` at ${where}` : ''}: ${issue.message}`);
  }
  return result.output;
}

function splitFrontmatter(source: string, label: string): { data: unknown; body: string } {
  const match = /^---\r?\n([\s\S]*?)\r?\n---\r?\n?([\s\S]*)$/.exec(source);
  if (!match) throw new ContentError(`Missing frontmatter in ${label}`);
  return { data: parseYaml(match[1] ?? ''), body: (match[2] ?? '').trim() };
}

function loadLocale(root: string, locale: Locale, slugs: readonly string[]): PortfolioLocale {
  const suffix = LOCALE_SUFFIX[locale];
  const base = join(root, 'portfolio');
  const aboutLabel = `portfolio/about.${suffix}.md`;
  const about = splitFrontmatter(
    readRequired(join(base, `about.${suffix}.md`), aboutLabel),
    aboutLabel,
  );
  const experienceLabel = `portfolio/experience.${suffix}.yaml`;
  const skillsLabel = `portfolio/skills.${suffix}.yaml`;
  const projects: Project[] = slugs.map((slug) => {
    const label = `portfolio/projects/${slug}/${suffix}.md`;
    const { data, body } = splitFrontmatter(
      readRequired(join(base, 'projects', slug, `${suffix}.md`), label),
      label,
    );
    return {
      slug,
      ...validate(ProjectFrontmatterSchema, data, label),
      markdown: body,
      html: renderMarkdown(body),
    };
  });
  return {
    about: {
      ...validate(AboutFrontmatterSchema, about.data, aboutLabel),
      markdown: about.body,
      html: renderMarkdown(about.body),
    },
    experience: validate(
      ExperienceSchema,
      parseYaml(readRequired(join(base, `experience.${suffix}.yaml`), experienceLabel)),
      experienceLabel,
    ),
    skills: validate(
      SkillsSchema,
      parseYaml(readRequired(join(base, `skills.${suffix}.yaml`), skillsLabel)),
      skillsLabel,
    ),
    projects: projects.sort((a, b) => a.order - b.order),
  };
}

const sameJson = (a: unknown, b: unknown) => JSON.stringify(a) === JSON.stringify(b);

/** Reads and validates the whole portfolio; locale parity problems are build errors. */
export function loadPortfolio(contentRoot: string): Portfolio {
  const projectsDir = join(contentRoot, 'portfolio', 'projects');
  const slugs = existsSync(projectsDir)
    ? readdirSync(projectsDir)
        .filter((name) => statSync(join(projectsDir, name)).isDirectory())
        .sort()
    : [];
  const [pt, en] = LOCALES.map((locale) => loadLocale(contentRoot, locale, slugs)) as [
    PortfolioLocale,
    PortfolioLocale,
  ];

  if (
    !sameJson(
      pt.experience.map((e) => e.id),
      en.experience.map((e) => e.id),
    )
  ) {
    throw new ContentError('Experience ids differ between pt and en');
  }
  for (const [index, project] of pt.projects.entries()) {
    const other = en.projects[index];
    const shared = (p: Project) => ({
      stack: p.stack,
      featured: p.featured,
      order: p.order,
      links: p.links,
    });
    if (!other || !sameJson(shared(project), shared(other))) {
      throw new ContentError(
        `Project ${project.slug}: stack/featured/order/links must match in pt and en`,
      );
    }
  }
  return { locales: { 'pt-BR': pt, en }, cvAvailable: existsSync(join(contentRoot, CV_FILE)) };
}
