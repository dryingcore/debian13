# Como criar um programa

Um programa é um app do SO (Arquivos, Configurações…). Ele vive em `apps/web/src/programs/<id>/` e só pode importar o **SDK** (`programs/sdk`), `@portfolio/ui`, `@portfolio/i18n` e `@portfolio/kernel` — nunca o shell, a plataforma ou outro programa.

## 1. Manifesto

`apps/web/src/programs/notes/manifest.ts`:

```ts
import { defineProgram } from '../sdk/index.ts';

export const notesManifest = defineProgram({
  id: 'notes',
  nameKey: 'apps.notes.name', // chave i18n do nome
  icon: 'text-x-generic', // IconName de @portfolio/ui
  category: 'utilities',
  mimeTypes: ['text/plain'], // abre .txt pelo "Abrir com" e como padrão se for o primeiro
  singleInstance: false,
  pinnedByDefault: false, // aparece na dock por padrão?
  defaultWindow: { width: 640, height: 480, minWidth: 320, minHeight: 240 },
  load: () => import('./NotesApp.tsx'), // carregado só quando a janela abre
});
```

## 2. Componente

```tsx
import type { ProgramComponent } from '../sdk/index.ts';

const NotesApp: ProgramComponent = ({ ctx }) => {
  // ctx: fs, trash, launch, openPath, appsForPath, notify, settings, window,
  //      args (ex.: args.path), t, locale, formFactor ('desktop' | 'mobile')
  return <p>{ctx.t('apps.notes.name')}</p>;
};

export default NotesApp;
```

Hooks úteis do SDK: `useDirectory(ctx, path)` (lista e acompanha uma pasta), `useSettingValue(ctx, grupo, chave)`, `useFileUrl(ctx, path)`.

## 3. Textos

Adicione as chaves em `packages/i18n/src/catalogs/pt-BR.ts` **e** `en.ts` (o `tsc` falha se faltar uma).

## 4. Registrar

Inclua o manifesto em `apps/web/src/programs/catalog/index.ts`. A ordem importa: o primeiro app que aceita um MIME é o padrão para abri-lo.

## 5. Testar

- Lógica pura em arquivos `*.ts` com testes Vitest ao lado.
- Uma jornada E2E em `e2e/specs/<id>.spec.ts` ([guia](../testes/como-escrever-e2e.md)); use `?open=<id>` para abrir direto.
- Rode `pnpm lint` — o lint de fronteiras garante que o programa não importou o que não devia.
