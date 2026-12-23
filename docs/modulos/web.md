# Módulo `@portfolio/web` (apps/web)

SPA em Vite + React 19 que compõe o kernel com os adapters do navegador e renderiza o shell e os programas.

## Estrutura

| Pasta                         | Camada            | Papel                                                                    |
| ----------------------------- | ----------------- | ------------------------------------------------------------------------ |
| `src/main.tsx`, `src/App.tsx` | entrada           | Monta o React, injeta o catálogo de programas no `KernelProvider`        |
| `src/platform/`               | `web-platform`    | Adapters (IndexedDB), boot do kernel, hooks React, tema, formato da tela |
| `src/programs/sdk/`           | `program-sdk`     | Contrato dos programas: `ProgramContext`, `defineProgram`, hooks         |
| `src/programs/catalog/`       | `program-catalog` | Lista ordenada de programas instalados                                   |
| `src/programs/<id>/`          | `program`         | Um diretório por programa                                                |
| `src/shell/`                  | `web-shell`       | Boot/login, desktop GNOME, Phosh, janelas                                |

## Plataforma

| Export                                                                                            | Descrição                                                                                                                         |
| ------------------------------------------------------------------------------------------------- | --------------------------------------------------------------------------------------------------------------------------------- |
| `createIdbWritableStore(dbName?)`                                                                 | Port `WritableStore` em IndexedDB (banco `debian-os`, store `files` indexado por `parent`). Cota estourada → `VfsError('ENOSPC')` |
| `createIdbSettingsPort(dbName?)`                                                                  | Port `SettingsPort` (store `settings`, chave `current`)                                                                           |
| `StorageUnavailableError`                                                                         | IndexedDB indisponível → o boot cai para stores em memória e mostra uma notificação                                               |
| `parseLaunchParams(search)`                                                                       | `?boot=skip`, `?open=<app>` (implica pular o boot), `?path=<caminho>`, `?welcome=0` (não abrir o "Sobre mim" na primeira visita)  |
| `<KernelProvider manifests>`                                                                      | Faz o boot do kernel uma vez; tela preta até ficar pronto                                                                         |
| `useKernel`, `useLaunchParams`, `useKernelStore`, `useSettings`, `useTranslator`, `useFormFactor` | Hooks do shell (programas usam o SDK)                                                                                             |
| `useThemeApplier()`                                                                               | Aplica tema, cor de destaque, texto grande, "reduzir animações" e `lang` no `<html>`                                              |

## SDK de programas

```ts
export default defineProgram({
  id: 'files',
  nameKey: 'apps.files.name',
  icon: 'system-file-manager',
  category: 'system',
  mimeTypes: ['inode/directory'],
  singleInstance: false,
  pinnedByDefault: true,
  defaultWindow: { width: 900, height: 600, minWidth: 360, minHeight: 300 },
  load: () => import('./FilesApp.tsx'),
});
```

O componente recebe `{ ctx: ProgramContext }`: fs, lixeira, `launch`, `openPath`, `appsForPath`, `notify`, configurações, controle da janela, `t`, `locale` e `formFactor` (`desktop`/`mobile`). Hooks: `useSettingValue(ctx, grupo, chave)` e `useDirectory(ctx, caminho)` (lista e acompanha mudanças via `fs.watch`).

Conteúdo do portfólio: `portfolioFor(ctx)` (alias `usePortfolio`) devolve perfil público, Sobre mim, experiência, habilidades e projetos no idioma de `ctx.locale`, além de `cvPath` (ou `null` sem o PDF). Os tipos (`Project`, `ExperienceItem`…) são reexportados pelo SDK, então os programas não importam `@portfolio/content`.

Catálogo, tipos MIME e o uso do SDK por app: [Programas](../arquitetura/programas.md).
