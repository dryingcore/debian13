# Documentação — Debian Portfolio OS

Portfólio pessoal em forma de sistema operacional Debian (GNOME) simulado no navegador.

## Comece por aqui

- [Visão geral da arquitetura](arquitetura/visao-geral.md)
- [Setup do ambiente](desenvolvimento/setup.md)
- [Convenções](desenvolvimento/convencoes.md)

## Arquitetura

- [Visão geral](arquitetura/visao-geral.md) — camadas, pacotes e serviços Docker
- [Kernel](arquitetura/kernel.md) — domínio do SO, fluxo de `launch`, sistema de arquivos em camadas
- [Shell](arquitetura/shell.md) — sessão, janelas, barra superior, dock, desktop, Atividades, atalhos e Phosh
- [Programas](arquitetura/programas.md) — catálogo, tipos MIME, uso do SDK por app e primeira visita

## Decisões técnicas (ADRs)

| ADR                                                      | Tema                                         |
| -------------------------------------------------------- | -------------------------------------------- |
| [0000](decisoes-tecnicas/0000-modelo.md)                 | Modelo de ADR                                |
| [0001](decisoes-tecnicas/0001-spa-vite-react.md)         | SPA estática com Vite + React 19             |
| [0002](decisoes-tecnicas/0002-kernel-sem-react.md)       | Kernel em TypeScript puro                    |
| [0003](decisoes-tecnicas/0003-vfs-overlay-indexeddb.md)  | Sistema de arquivos em overlay com IndexedDB |
| [0006](decisoes-tecnicas/0006-terminal-simulado-e-vm.md) | Terminal simulado agora, VM real depois      |
| [0008](decisoes-tecnicas/0008-i18n-pt-en.md)             | i18n pt-BR + en tipado                       |
| [0009](decisoes-tecnicas/0009-phosh-mobile.md)           | Modo Phosh no celular                        |
| [0010](decisoes-tecnicas/0010-caddy-e-localhost.md)      | Caddy e HTTPS em `*.localhost`               |
| [0011](decisoes-tecnicas/0011-conteudo-versionado.md)    | Conteúdo versionado no repositório           |
| [0012](decisoes-tecnicas/0012-monorepo-pnpm.md)          | Monorepo com pnpm workspaces                 |

Os ADRs 0004, 0005 e 0007 (navegador, proxy e DOOM) chegam com os próximos subprojetos.

## Módulos

[kernel](modulos/kernel.md) · [ui](modulos/ui.md) · [i18n](modulos/i18n.md) · [content](modulos/content.md) · [web](modulos/web.md) · [terminal](modulos/terminal.md)

## Desenvolvimento

- [Setup](desenvolvimento/setup.md)
- [Convenções e fronteiras entre camadas](desenvolvimento/convencoes.md)
- [Como criar um programa](desenvolvimento/como-criar-um-programa.md)
- [Fluxo de branches e CI](desenvolvimento/fluxo-de-branches.md)

## Conteúdo, testes e operação

- [Como editar o conteúdo](conteudo/README.md)
- [Estratégia de testes](testes/estrategia.md) · [Como escrever um E2E](testes/como-escrever-e2e.md)
- [Runbook local](operacao/runbook-local.md) · [Deploy em VPS](operacao/deploy-vps.md)
