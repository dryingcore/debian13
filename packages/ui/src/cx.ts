/** Joins class names, skipping empty values (CSS module lookups may be undefined). */
export function cx(...classes: ReadonlyArray<string | false | null | undefined>): string {
  return classes.filter(Boolean).join(' ');
}
