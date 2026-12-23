# 0002 — Kernel em TypeScript puro, sem React

- **Status:** aceita
- **Data:** 2026-10-26

## Contexto

Um SO simulado tem muitas regras: foco e empilhamento de janelas, snap, processos de instância única, sistema de arquivos, lixeira, sessão. Misturadas a componentes React, essas regras ficam difíceis de testar e de reutilizar no shell desktop e no modo celular.

## Decisão

Todo o domínio vive em `@portfolio/kernel`, em TypeScript puro:

- estado em stores `zustand/vanilla` (sem dependência de React); a UI assina com `useStore`;
- validação com `valibot`;
- infraestrutura entra por ports (`WritableStore`, `SettingsPort`, `ReadonlyLayer`);
- o lint de fronteiras proíbe React, DOM e qualquer outro pacote no kernel.

## Alternativas consideradas

- **Estado direto em componentes/Context do React** — mais rápido no começo, mas as regras ficam espalhadas e só são testáveis renderizando componentes.
- **Redux Toolkit** — bom para domínio puro, porém mais cerimônia (actions, reducers, slices) do que o necessário.
- **XState para a sessão** — modelaria bem a máquina de estados, mas é uma dependência a mais para cinco estados.

## Consequências

- Testes unitários rápidos, em Node, sem navegador (dezenas de casos cobrindo janelas, VFS, lixeira e configurações).
- O mesmo kernel serve o shell GNOME e o Phosh; só a renderização muda.
- Arrastar janelas não passa pelo store a cada pixel: a UI aplica `transform` direto no DOM e só envia a posição final (ver arquitetura do shell).
