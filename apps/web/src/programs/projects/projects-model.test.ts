import type { Project } from '../sdk/index.ts';
import { describe, expect, it } from 'vitest';
import { allTechnologies, filterProjects } from './projects-model.ts';

const project = (slug: string, stack: string[], featured: boolean, order: number): Project => ({
  slug,
  title: slug,
  tagline: '',
  period: '',
  role: '',
  stack,
  highlights: [],
  featured,
  order,
  links: { demo: null, code: null },
  markdown: '',
  html: '',
});

const projects = [
  project('a', ['TypeScript', 'React'], false, 1),
  project('b', ['php', 'TypeScript'], true, 3),
  project('c', ['Python'], true, 2),
];

describe('projects model', () => {
  it('lists unique technologies sorted case-insensitively', () => {
    expect(allTechnologies(projects)).toEqual(['php', 'Python', 'React', 'TypeScript']);
  });

  it('filters by technology with featured projects first', () => {
    expect(filterProjects(projects, null).map((p) => p.slug)).toEqual(['c', 'b', 'a']);
    expect(filterProjects(projects, 'TypeScript').map((p) => p.slug)).toEqual(['b', 'a']);
  });
});
