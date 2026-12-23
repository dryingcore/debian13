# 0012 — Monorepo com pnpm workspaces

- **Status:** aceita
- **Data:** 2026-10-26

## Contexto

O projeto tem um núcleo de domínio (kernel), um design system, i18n, conteúdo, a SPA e, nos próximos subprojetos, um serviço em Go e builds de WebAssembly. Precisamos de fronteiras claras entre essas partes sem o custo de publicar pacotes.

## Decisão

Um único repositório com **pnpm workspaces** (`packages/*`, `apps/*`, `e2e`, `tooling`). Pacotes TypeScript são consumidos como código-fonte via `exports` e o alias `@portfolio/*` (`paths` no `tsconfig.base.json`). As fronteiras entre camadas são verificadas por `eslint-plugin-boundaries`. O pnpm é fixado em `packageManager` e ativado pelo corepack.

## Alternativas consideradas

- **Turborepo/Nx** — cache de tarefas e grafo de projetos. Não necessários com poucos pacotes e sem etapa de build por pacote.
- **npm/yarn workspaces** — funcionam, mas o pnpm tem `node_modules` estrito (impede dependências fantasmas) e instalação mais rápida.
- **Repositórios separados** — versionamento e coordenação de mudanças muito mais caros para um projeto pessoal.

## Consequências

- Mudanças que atravessam pacotes viram um único commit.
- Sem etapa de build por pacote: Vite e Vitest compilam o TypeScript dos pacotes diretamente.
- Foi usado o pnpm 11: o pnpm 12 distribui um binário nativo que o corepack 0.34 ainda não ativa.
