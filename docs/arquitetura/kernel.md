# Arquitetura do kernel

O kernel (`packages/kernel`) é o domínio do SO. Ele não conhece React, DOM, IndexedDB nem rede: recebe tudo isso por **ports** e expõe stores (`zustand/vanilla`) e comandos. A UI apenas lê os stores e chama os comandos.

```mermaid
flowchart TB
  subgraph Kernel["@portfolio/kernel"]
    bus[(EventBus)]
    registry[AppRegistry]
    processes[ProcessManager]
    windows[WindowManager]
    vfs[OverlayFS]
    trash[Trash]
    settings[SettingsStore]
    notifications[NotificationCenter]
    session[Session]
  end
  base[ReadonlyLayer<br/>disco base do build] --> vfs
  store[WritableStore port] --> vfs
  port[SettingsPort] --> settings
  vfs --> trash
  processes --> registry
  session -- onTerminate --> processes
  session -- onLogin --> settings
  vfs & processes & windows & settings & notifications & session -- eventos --> bus
  subgraph Platform["apps/web/src/platform (adapters)"]
    idb[IndexedDB]
    mem[memória]
  end
  idb -. implementa .-> store
  idb -. implementa .-> port
  mem -. fallback .-> store
```

## Fluxo de `launch`

```mermaid
sequenceDiagram
  participant UI as Shell / programa
  participant K as Kernel
  participant P as ProcessManager
  participant W as WindowManager
  UI->>K: launch('files', { path })
  alt app singleInstance já aberto
    K->>W: focus(janela existente)
    K-->>UI: { pid, windowId, reused: true }
  else
    K->>P: spawn('files', { path })
    K->>W: open({ pid, title: nameKey, size do manifesto })
    K-->>UI: { pid, windowId, reused: false }
  end
  Note over UI: o shell renderiza a janela e carrega o programa sob demanda (manifest.load)
```

## Sistema de arquivos em camadas

```
leitura:  camada do usuário (IndexedDB) ──► se não houver ──► disco base (somente leitura)
escrita:  sempre na camada do usuário (copy-up)
remoção:  apaga da camada do usuário; se existir no disco base, grava um whiteout
reset():  limpa a camada do usuário → volta ao conteúdo original
```

Decisões: [ADR 0002](../decisoes-tecnicas/0002-kernel-sem-react.md) e [ADR 0003](../decisoes-tecnicas/0003-vfs-overlay-indexeddb.md).
