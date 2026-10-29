import type { Project } from '../sdk/index.ts';

const byText = (a: string, b: string) => a.localeCompare(b, undefined, { sensitivity: 'base' });

export function allTechnologies(projects: readonly Project[]): string[] {
  return [...new Set(projects.flatMap((p) => p.stack))].sort(byText);
}

/** Projects using `tech` (all when null): featured first, then by `order`. */
export function filterProjects(projects: readonly Project[], tech: string | null): Project[] {
  return projects
    .filter((p) => tech === null || p.stack.includes(tech))
    .sort((a, b) => Number(b.featured) - Number(a.featured) || a.order - b.order);
}
