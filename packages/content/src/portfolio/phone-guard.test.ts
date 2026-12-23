import { readdirSync, readFileSync, statSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { expect, it } from 'vitest';
import { PHONE_PATTERN } from './schema.ts';

const contentRoot = fileURLToPath(new URL('../..', import.meta.url));
const SKIP = new Set(['private', 'node_modules', 'assets']);

function textFiles(dir: string): string[] {
  return readdirSync(dir).flatMap((name) => {
    const path = join(dir, name);
    if (statSync(path).isDirectory()) return SKIP.has(name) ? [] : textFiles(path);
    return /\.(md|ya?ml|json|desktop|ts)$/.test(name) ? [path] : [];
  });
}

it('never publishes a phone number in packages/content', () => {
  const offenders = textFiles(contentRoot).filter((file) =>
    PHONE_PATTERN.test(readFileSync(file, 'utf8')),
  );
  expect(offenders).toEqual([]);
});
