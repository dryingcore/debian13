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

## Janelas (`windows/`)

| Export                                                                                       | Descrição                                                                                                                                                                                                                                                      |
| -------------------------------------------------------------------------------------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `createWindowManager({ bus, workArea })`                                                     | Store `WindowsState` (`windows`, `order` de trás para frente, `focusedId`, `workArea`) e comandos `open`, `focus`, `move`, `resize`, `minimize`, `maximize`, `restore`, `toggleMaximize`, `tile`, `setFullscreen`, `setTitle`, `close`, `setWorkArea`, `byPid` |
| `clampToWorkArea(rect, area)`                                                                | Garante que ao menos `MIN_VISIBLE` (48px) da janela fique dentro da área — a barra de título sempre alcançável                                                                                                                                                 |
| `snapZone(pointer, area)`                                                                    | `maximize` no topo, `left`/`right` nas laterais (até `SNAP_THRESHOLD` = 8px)                                                                                                                                                                                   |
| `tiledRect(side, area)`, `fitSize(size, min, area)`, `cascadePosition(existing, size, area)` | Geometria pura usada pelo gerenciador e pelo shell                                                                                                                                                                                                             |

Regras: `bounds` é sempre o retângulo efetivo (maximizada = área de trabalho); `restoreBounds` guarda para onde voltar. Minimizar lembra o estado anterior (`stateBeforeMinimize`). Ao mudar a área de trabalho (`setWorkArea`, ex.: janela do navegador encolheu), todas as janelas são reajustadas para continuar alcançáveis.

## Sistema de arquivos (`vfs/`)

| Export                                                                                     | Descrição                                                                                                                         |
| ------------------------------------------------------------------------------------------ | --------------------------------------------------------------------------------------------------------------------------------- |
| `normalize`, `join`, `dirname`, `basename`, `extname`, `isSameOrDescendant`, `resolvePath` | Caminhos POSIX absolutos, sempre em **NFC** (um nome decomposto vindo do macOS é o mesmo arquivo)                                 |
| `VfsError` / `isVfsError(e, code?)`                                                        | Erros com códigos POSIX: `ENOENT`, `EEXIST`, `ENOTDIR`, `EISDIR`, `ENOTEMPTY`, `EROFS`, `EINVAL`, `ENOSPC`                        |
| `createBaseLayer(manifest, fetchBytes)`                                                    | Camada **somente leitura** a partir do manifesto do disco base; arquivos `inline` ou por `url` (com cache)                        |
| `createMemoryStore()`                                                                      | Implementação em memória do port `WritableStore` (testes e fallback)                                                              |
| `createOverlayFs({ base, store, bus })`                                                    | `FileSystem`: `stat`, `exists`, `readdir`, `readFile`, `readText`, `writeFile`, `mkdir`, `rm`, `rename`, `copy`, `watch`, `reset` |

Semântica do overlay:

- Escrever sobre um arquivo do disco base grava uma cópia na camada do usuário (_copy-up_).
- Apagar algo do disco base grava um _whiteout_ que o esconde; `reset()` apaga a camada do usuário e tudo volta ao original.
- `readdir` ordena por nome com ordenação numérica (`a2` antes de `a10`).
- Renomear/copiar diretórios é recursivo; mover uma pasta para dentro dela mesma é `EINVAL`; destino existente é `EEXIST`.
- Toda mutação emite `fs:changed` e avisa os `watch` do diretório pai.

### Utilitários de arquivos

| Export                                                        | Descrição                                                                                                                                                                               |
| ------------------------------------------------------------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `uniqueName(fs, dir, name)`                                   | Nome livre no diretório: `relatório.md` → `relatório (2).md` → `relatório (3).md`                                                                                                       |
| `createTrash({ fs, home })`                                   | Lixeira no layout freedesktop (`~/.local/share/Trash/{files,info}`, arquivos `.trashinfo`): `trash`, `list`, `restore` (recria pastas ausentes e evita sobrescrever), `remove`, `empty` |
| `parseDesktopEntry(text)` / `desktopEntryName(entry, locale)` | Lê atalhos `.desktop` (`Type=Application\|Link`, `Name[pt_BR]`, `Icon`, `Exec=app:<id>`, `URL=file:///…`)                                                                               |

## Configurações (`settings/`)

| Grupo.chave                  | Valores                                                                          | Padrão                |
| ---------------------------- | -------------------------------------------------------------------------------- | --------------------- |
| `appearance.theme`           | `light`, `dark`, `auto`                                                          | `auto`                |
| `appearance.accent`          | `debian`, `blue`, `teal`, `green`, `yellow`, `orange`, `purple`, `pink`, `slate` | `debian`              |
| `appearance.wallpaper`       | `builtin:<id>` ou caminho do VFS                                                 | `builtin:ceratopsian` |
| `dock.size`                  | `small`, `medium`, `large`                                                       | `medium`              |
| `dock.intellihide`           | booleano                                                                         | `false`               |
| `dock.pinned`                | lista de ids ou `null` (usa `pinnedByDefault`)                                   | `null`                |
| `region.locale`              | `pt-BR`, `en`                                                                    | idioma detectado      |
| `accessibility.reduceMotion` | `system`, `on`, `off`                                                            | `system`              |
| `accessibility.largeText`    | booleano                                                                         | `false`               |
| `sound.volume`               | inteiro 0–100                                                                    | `70`                  |
| `sound.muted`                | booleano                                                                         | `false`               |
| `system.bootAnimation`       | `first-visit`, `always`, `never`                                                 | `first-visit`         |
| `system.hasBooted`           | booleano                                                                         | `false`               |

| Export                                             | Descrição                                                                                                                                    |
| -------------------------------------------------- | -------------------------------------------------------------------------------------------------------------------------------------------- |
| `createSettingsStore({ port, bus, defaults })`     | `load`, `get`, `set` (valida; lança `SettingsValidationError`), `reset`; emite `settings:changed`                                            |
| `parseSettings(raw, defaults)`                     | Recupera dados persistidos **chave por chave**: valor inválido ou ausente volta ao padrão, chaves desconhecidas são descartadas, nunca lança |
| `type SettingsPort` / `createMemorySettingsPort()` | Port de persistência (IndexedDB em produção, memória em testes)                                                                              |

## Processos, sessão e notificações

| Export                                                        | Descrição                                                                                                                                                     |
| ------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `createProcessManager({ registry, bus })`                     | `spawn(appId, args)` (PIDs a partir de 1000), `kill`, `findByApp`, `list`                                                                                     |
| `initialSessionState({ bootSkip, bootAnimation, hasBooted })` | `?boot=skip` → `desktop`; `always` → `booting`; `never` → `login`; `first-visit` → `booting` só na primeira visita                                            |
| `createSession({ bus, initial, onLogin, onTerminate })`       | Máquina de estados `booting → login → desktop ⇄ locked`, `off`; `logout`/`shutdown`/`restart` encerram todos os processos; transições inválidas são ignoradas |
| `createNotificationCenter({ bus })`                           | `post` (mais recentes primeiro, máximo 50), `dismiss`, `markAllRead`, `clear`                                                                                 |

## Composição (`createKernel`)

`createKernel(deps)` monta todos os módulos e devolve o `Kernel`:

- `launch(appId, args?)` — apps `singleInstance` já abertos só ganham foco (`reused: true`); os demais criam processo + janela (uma janela por processo).
- `openPath(path)` — abre com o app padrão do MIME (`inode/directory` → Arquivos); sem app associado → `VfsError('EINVAL')`.
- `appsForPath(path)` — apps capazes de abrir o arquivo ("Abrir com…").
- `closeWindow(windowId)` — fecha a janela e encerra o processo.
- `killAll()` — usado ao sair, desligar e reiniciar.

`ProgramContextBase` é a parte do kernel que um programa recebe (fs, lixeira, abrir apps/arquivos, notificar, configurações, controlar a própria janela). A camada web acrescenta tradução, idioma e formato (desktop/mobile).

`deps` recebe os **ports** (`ReadonlyLayer`, `WritableStore`, `SettingsPort`) — o kernel nunca sabe se está em IndexedDB ou em memória.
