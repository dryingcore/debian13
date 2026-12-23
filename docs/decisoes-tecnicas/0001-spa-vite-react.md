# 0001 — SPA estática com Vite + React 19 + TypeScript

- **Status:** aceita
- **Data:** 2026-10-26

## Contexto

O portfólio é um SO simulado: uma única página, 100% interativa, sem conteúdo que precise de renderização no servidor. Precisamos de um ecossistema maduro (terminal com xterm.js, PDF, editor de código) e de boa experiência de desenvolvimento.

## Decisão

SPA estática com **Vite 8 + React 19 + TypeScript estrito**. O build gera arquivos estáticos servidos pelo Caddy — não há servidor Node em produção. Estado do SO no kernel (`zustand/vanilla`), animações com Motion, persistência em IndexedDB.

## Alternativas consideradas

- **Next.js** (usado pelo daedalOS) — SSR e rotas não ajudam numa aplicação de uma página só e totalmente cliente; exigiria servidor Node ou export estático com limitações e `"use client"` em tudo.
- **SolidJS / Svelte 5** — reatividade mais fina e bundle menor, mas ecossistema menor para os apps planejados e menos familiar para quem avalia o código.

## Consequências

- Deploy trivial (arquivos estáticos + Caddy).
- O React re-renderiza mais que Solid/Svelte: arrastar janelas aplica `transform` direto no DOM e só grava a posição final no kernel.
- Programas pesados (PDF, DOOM, VM) são carregados sob demanda via `import()` no manifesto.
