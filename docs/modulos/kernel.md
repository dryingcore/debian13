# Módulo `@portfolio/kernel`

Domínio do sistema operacional em TypeScript puro: sem React, sem DOM, sem I/O direto. Estado em stores `zustand/vanilla`; validação com `valibot`. Infraestrutura (IndexedDB, rede) entra por **ports** implementados em `apps/web/src/platform`.

Arquitetura e fluxos: [../arquitetura/kernel.md](../arquitetura/kernel.md).

## Eventos (`events/`)

| Export                        | Descrição                                                                                                                                                     |
| ----------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `createEventBus<E>(options?)` | Barramento tipado. `on(type, handler)` devolve a função de cancelamento; `emit(type, payload)`. Um handler que lança não impede os demais (`onHandlerError`). |
| `type KernelEvents`           | Eventos do sistema: `fs:changed`, `process:started/exited`, `window:opened/closed/focused`, `settings:changed`, `notification:posted`, `session:changed`.     |

## Registro de apps (`registry/`)

| Export                         | Descrição                                                                                                                                  |
| ------------------------------ | ------------------------------------------------------------------------------------------------------------------------------------------ |
| `type AppManifest<TModule>`    | `id`, `nameKey` (i18n), `icon`, `category`, `mimeTypes` (aceita `image/*`), `singleInstance`, `pinnedByDefault`, `defaultWindow`, `load()` |
| `createAppRegistry(manifests)` | `get`, `list`, `appsForMime`, `defaultAppForMime`. Lança em `id` duplicado; a ordem do array define o app padrão.                          |
| `mimeTypeOf(path, kind)`       | MIME pela extensão (sem diferenciar maiúsculas). Diretório → `inode/directory`; desconhecido → `application/octet-stream`.                 |
