import boundaries from 'eslint-plugin-boundaries';
import type { Linter } from 'eslint';

/**
 * Architecture layers. The first matching descriptor wins (elementsSingleMatch),
 * so more specific paths must come before the generic `program` folder.
 * Entry files (apps/web/src/main.tsx, App.tsx) belong to no element and may import anything.
 */
const elements = [
  { type: 'kernel', pattern: 'packages/kernel/src' },
  { type: 'i18n', pattern: 'packages/i18n/src' },
  // The UI element includes packages/ui/assets so components can import vendored files.
  { type: 'ui', pattern: 'packages/ui' },
  { type: 'content', pattern: 'packages/content/src' },
  { type: 'web-platform', pattern: 'apps/web/src/platform' },
  { type: 'program-sdk', pattern: 'apps/web/src/programs/sdk' },
  { type: 'program-catalog', pattern: 'apps/web/src/programs/catalog' },
  { type: 'program', pattern: 'apps/web/src/programs/*', capture: ['programId'] },
  { type: 'web-shell', pattern: 'apps/web/src/shell' },
].map((descriptor) => ({ partialMatch: false, ...descriptor }));

const toElements = (...types: string[]) => ({ to: { element: { types: { anyOf: types } } } });

const policies = [
  { from: { element: { type: 'kernel' } }, allow: toElements('kernel') },
  {
    from: { element: { type: 'kernel' } },
    allow: { to: { module: { origin: 'external', source: ['zustand', 'valibot'] } } },
  },
  { from: { element: { type: 'i18n' } }, allow: toElements('i18n') },
  { from: { element: { type: 'ui' } }, allow: toElements('ui') },
  { from: { element: { type: 'content' } }, allow: toElements('content', 'kernel') },
  {
    from: { element: { type: 'web-platform' } },
    allow: toElements('web-platform', 'kernel', 'i18n', 'ui', 'content', 'program-sdk'),
  },
  {
    from: { element: { type: 'program-sdk' } },
    allow: toElements('program-sdk', 'kernel', 'i18n', 'ui', 'content'),
  },
  {
    from: { element: { type: 'program' } },
    allow: toElements('program-sdk', 'ui', 'i18n', 'kernel'),
  },
  {
    from: { element: { type: 'program' } },
    allow: {
      to: {
        element: {
          type: 'program',
          captured: { programId: '{{ from.element.captured.programId }}' },
        },
      },
    },
  },
  {
    from: { element: { type: 'program-catalog' } },
    allow: toElements('program', 'program-sdk', 'kernel'),
  },
  {
    from: { element: { type: 'web-shell' } },
    allow: toElements(
      'web-shell',
      'web-platform',
      'program-catalog',
      'program-sdk',
      'kernel',
      'ui',
      'i18n',
    ),
  },
  // Third-party packages: everything except the pure layers (kernel has its own allowlist above).
  {
    from: { element: { types: { noneOf: ['kernel', 'i18n'] } } },
    allow: { to: { module: { origin: ['external', 'core'] } } },
  },
];

export const boundariesConfig: Linter.Config = {
  files: ['packages/*/src/**/*.{ts,tsx}', 'apps/web/src/**/*.{ts,tsx}'],
  // Tests may use test-only tooling (vitest, fake-indexeddb, testing-library).
  ignores: ['**/*.test.{ts,tsx}'],
  plugins: { boundaries },
  settings: {
    'boundaries/elements': elements,
    'boundaries/elements-single-match': true,
    'import/resolver': {
      typescript: { project: 'tsconfig.base.json', alwaysTryTypes: true },
    },
  },
  rules: {
    'boundaries/dependencies': [
      'error',
      { default: 'disallow', checkAllOrigins: true, checkUnknownLocals: true, policies },
    ],
  },
};
