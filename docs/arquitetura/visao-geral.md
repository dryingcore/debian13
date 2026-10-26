# Visão geral da arquitetura

O SO é uma **SPA estática**. Um núcleo de domínio em TypeScript puro (kernel) guarda todas as regras; a interface (shell e programas) só lê seu estado e chama seus comandos; a infraestrutura do navegador entra por adapters. As dependências apontam sempre para dentro e o lint quebra o build se uma camada importar o que não deve ([convenções](../desenvolvimento/convencoes.md)).

## Camadas

```mermaid
flowchart TB
  subgraph web["apps/web"]
    entry["main.tsx / App.tsx<br/>(composição)"]
    shell["shell/<br/>sessão · GNOME · Phosh · janelas"]
    programs["programs/&lt;id&gt;<br/>Arquivos · Configurações"]
    sdk["programs/sdk<br/>ProgramContext · hooks"]
    catalog["programs/catalog"]
    platform["platform/<br/>IndexedDB · boot · hooks · tema"]
  end
  kernel["packages/kernel<br/>janelas · processos · VFS · lixeira · sessão · settings"]
  ui["packages/ui<br/>tokens · ícones · componentes"]
  i18n["packages/i18n"]
  content["packages/content<br/>perfil · disco base"]

  entry --> shell & platform & catalog
  shell --> platform & catalog & sdk & kernel & ui & i18n
  catalog --> programs
  programs --> sdk & ui & i18n & kernel
  sdk --> kernel & ui & i18n
  platform --> kernel & i18n & ui & content & sdk
  content -. tipos .-> kernel
```

## Fluxo de inicialização

1. O build gera o **disco base** a partir de `packages/content` (`virtual:base-disk`) e os arquivos estáticos com hash.
2. `KernelProvider` abre o IndexedDB (ou cai para memória), monta o kernel com o catálogo de programas e o perfil.
3. `SessionRoot` mostra boot → login → desktop conforme `kernel.session`; links `?open=` são aplicados ao chegar no desktop.
4. Programas são carregados sob demanda quando uma janela abre (`manifest.load()`).

## Serviços Docker

```mermaid
flowchart LR
  browser["Navegador<br/>https://os.localhost"] -->|443| caddy
  subgraph compose["docker compose"]
    caddy["caddy<br/>TLS interno · CSP · cache"]
    web["web (só dev)<br/>Vite :5173"]
    tools["tools (profile)<br/>lint · testes"]
    e2e["e2e (só testes)<br/>Playwright"]
  end
  caddy -->|CADDY_MODE=dev| web
  caddy -->|CADDY_MODE=static| dist[("/srv/os<br/>build estático")]
  e2e -. network_mode: service:caddy .-> caddy
```

| Arquivo             | Uso                                                                                                      |
| ------------------- | -------------------------------------------------------------------------------------------------------- |
| `compose.yaml`      | Base: Caddy (sem portas) e `tools`                                                                       |
| `compose.dev.yaml`  | `make dev`: Vite + Caddy em modo proxy, portas publicadas                                                |
| `compose.prod.yaml` | `make up`: imagem `runtime` com o `dist/`                                                                |
| `compose.test.yaml` | `make e2e`: build de produção próprio + runner Playwright, sem portas no host (roda junto com `make up`) |

## Estado do visitante

Tudo fica no navegador de quem visita: arquivos criados (camada gravável do VFS) e configurações em IndexedDB. O servidor não guarda nada; "Restaurar padrões" nas Configurações apaga esse estado.
