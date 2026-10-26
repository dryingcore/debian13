# 0009 — Modo Phosh no celular

- **Status:** aceita
- **Data:** 2026-10-26

## Contexto

Boa parte dos visitantes abre o portfólio pelo celular (links no LinkedIn, WhatsApp). Janelas arrastáveis e uma dock pensada para mouse não funcionam numa tela de 6".

## Decisão

Abaixo de **768 px de largura** o SO troca o shell para uma versão do **Phosh** (o shell mobile do GNOME, empacotado no Debian), mantendo o mesmo kernel, processos e apps:

- tela de bloqueio com relógio, desbloqueio por gesto para cima ou botão (substitui o login GDM);
- início com busca e grade de apps;
- apps sempre em tela cheia entre a barra superior (28 px) e a barra inferior (32 px);
- barra superior: puxar para baixo abre as mesmas configurações rápidas do desktop;
- barra inferior: tocar ou deslizar para cima abre o alternador de apps (cards; deslizar um card para cima fecha o app); botão "Início" minimiza tudo.

A troca é por largura (`matchMedia`), não por user-agent, e acontece ao vivo ao girar ou redimensionar sem perder os apps abertos. Programas recebem `ctx.formFactor` para ajustar o próprio layout.

## Alternativas consideradas

- **Mesmo desktop, só responsivo** — menos código, mas a experiência fica apertada e confusa.
- **Página de portfólio simples no celular** — mais simples ainda, mas perde o diferencial justamente onde muita gente abre.

## Consequências

- Dois shells para manter; os testes E2E rodam num projeto de celular (Pixel 7) com specs `@mobile`.
- Gestos usam Pointer Events e um classificador puro (`classifySwipe`: distância mínima 40 px, até 800 ms).
