import { fileURLToPath } from 'node:url';
import { ESLint } from 'eslint';
import tseslint from 'typescript-eslint';
import { describe, expect, it } from 'vitest';
import { boundariesConfig } from './boundaries.ts';

// The fixture tree mirrors the repo layout so relative and aliased imports resolve.
const fixtureRoot = fileURLToPath(new URL('./__fixtures__', import.meta.url));
const eslint = new ESLint({
  cwd: fixtureRoot,
  overrideConfigFile: true,
  overrideConfig: [
    { languageOptions: { parser: tseslint.parser } },
    {
      ...boundariesConfig,
      settings: {
        ...boundariesConfig.settings,
        'boundaries/root-path': fixtureRoot,
        'import/resolver': { typescript: { project: `${fixtureRoot}/tsconfig.json` } },
      },
    },
  ],
});

async function boundaryMessages(filePath: string, code: string) {
  const [result] = await eslint.lintText(code, { filePath: `${fixtureRoot}/${filePath}` });
  return (result?.messages ?? []).filter((m) => m.ruleId?.startsWith('boundaries/'));
}

describe('architecture boundaries', () => {
  it.each([
    ['packages/kernel/src/x.ts', "import React from 'react';\nexport const x = React;"],
    [
      'packages/kernel/src/x.ts',
      "import { Button } from '@portfolio/ui';\nexport const x = Button;",
    ],
    ['apps/web/src/programs/files/x.ts', "import { x } from '../settings/x';\nexport const y = x;"],
    ['apps/web/src/programs/files/x.ts', "import { x } from '../../shell/x';\nexport const y = x;"],
    [
      'apps/web/src/programs/files/x.ts',
      "import { x } from '../../platform/hooks';\nexport const y = x;",
    ],
    ['apps/web/src/shell/x.ts', "import { x } from '../programs/files/x';\nexport const y = x;"],
    ['packages/ui/src/x.ts', "import { x } from '@portfolio/kernel';\nexport const y = x;"],
  ])('%s forbids %s', async (filePath, code) => {
    expect(await boundaryMessages(filePath, code)).not.toHaveLength(0);
  });

  it.each([
    ['apps/web/src/programs/files/x.ts', "import { x } from '../sdk';\nexport const y = x;"],
    [
      'apps/web/src/programs/files/x.ts',
      "import { x as Button } from '@portfolio/ui';\nexport const y = Button;",
    ],
    ['apps/web/src/shell/x.ts', "import { x } from '../platform/hooks';\nexport const y = x;"],
    ['apps/web/src/shell/x.ts', "import { x } from '../programs/sdk';\nexport const y = x;"],
    [
      'apps/web/src/programs/catalog/index.ts',
      "import { x } from '../files/manifest';\nexport const y = x;",
    ],
    [
      'packages/kernel/src/x.ts',
      "import { createStore } from 'zustand/vanilla';\nexport const y = createStore;",
    ],
    ['packages/ui/src/x.ts', "import { useState } from 'react';\nexport const y = useState;"],
    ['packages/kernel/src/x.test.ts', "import { it } from 'vitest';\nexport const y = it;"],
  ])('%s allows %s', async (filePath, code) => {
    expect(await boundaryMessages(filePath, code)).toEqual([]);
  });
});
