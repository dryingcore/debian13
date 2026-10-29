import * as v from 'valibot';

export type Locale = 'pt-BR' | 'en';
export const LOCALE_SUFFIX: Readonly<Record<Locale, 'pt' | 'en'>> = { 'pt-BR': 'pt', en: 'en' };

/** Generic Brazilian phone shapes; content must never contain one (privacy guard). */
export const PHONE_PATTERN = /\(?\b\d{2}\)?\s?9?\d{4}-?\d{4}\b/;

const month = v.pipe(v.string(), v.regex(/^\d{4}-(0[1-9]|1[0-2])$/));
const text = v.pipe(v.string(), v.minLength(1));
const url = v.nullable(v.pipe(v.string(), v.startsWith('https://')));

export const ExperienceSchema = v.array(
  v.object({
    id: v.pipe(v.string(), v.regex(/^[a-z0-9-]+$/)),
    company: text,
    role: text,
    start: month,
    end: v.nullable(month),
    summary: text,
    highlights: v.array(text),
    stack: v.array(text),
  }),
);

export const SkillsSchema = v.array(v.object({ area: text, items: v.array(text) }));

export const ProjectFrontmatterSchema = v.object({
  title: text,
  tagline: text,
  period: text,
  role: text,
  stack: v.array(text),
  highlights: v.array(text),
  featured: v.boolean(),
  order: v.number(),
  links: v.object({ demo: url, code: url }),
});

export const AboutFrontmatterSchema = v.object({ headline: text });

export type ExperienceItem = v.InferOutput<typeof ExperienceSchema>[number];
export type SkillGroup = v.InferOutput<typeof SkillsSchema>[number];
export type ProjectLinks = v.InferOutput<typeof ProjectFrontmatterSchema>['links'];

export interface Project extends v.InferOutput<typeof ProjectFrontmatterSchema> {
  slug: string;
  markdown: string;
  html: string;
}

export interface PortfolioLocale {
  about: { headline: string; markdown: string; html: string };
  experience: ExperienceItem[];
  skills: SkillGroup[];
  projects: Project[];
}

export interface Portfolio {
  locales: Record<Locale, PortfolioLocale>;
  cvAvailable: boolean;
}

export const CV_FILE = 'private/Gabriel_Rocha_CV.pdf';
