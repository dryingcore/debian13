# Estratégia de testes

| Nível              | Ferramenta                       | Onde                                | O que cobre                                                                 |
| ------------------ | -------------------------------- | ----------------------------------- | --------------------------------------------------------------------------- |
| Unitário (domínio) | Vitest (Node)                    | `packages/kernel/src/**/*.test.ts`  | Janelas, VFS, lixeira, configurações, sessão, processos                     |
| Unitário (UI)      | Vitest + Testing Library (jsdom) | `packages/ui`, `apps/web`           | Componentes acessíveis, adapters IndexedDB (`fake-indexeddb`), hooks        |
| Arquitetura        | Vitest + ESLint                  | `tooling/eslint/boundaries.test.ts` | Regras de fronteira entre camadas                                           |
| Assets             | Vitest                           | `tooling/vendor/assets.test.ts`     | Ícones/papéis de parede vendorizados e créditos                             |
| Ponta a ponta      | Playwright                       | `e2e/specs`                         | Jornadas reais no build de produção, em Chromium, Firefox e celular emulado |

## Como rodar

```bash
pnpm test          # todos os unitários, rápido (host)
make test          # os mesmos, dentro do Docker
make e2e           # E2E: sobe o build de produção isolado e roda o Playwright em container
make e2e E2E_ARGS="--project=chromium-desktop specs/smoke.spec.ts"   # subconjunto
```

Relatório HTML e traces de falhas: `e2e/artifacts/playwright-report` e `e2e/artifacts/test-results`.

## Como o E2E funciona

- O stack de teste usa outro nome de projeto (`debian-os-e2e`) e **não publica portas** no host: pode rodar junto com `make dev`.
- O container do Playwright compartilha a rede do Caddy (`network_mode: service:caddy`). Como os navegadores sempre resolvem `*.localhost` para loopback, `https://os.localhost` chega ao Caddy de teste.
- Cada teste usa um contexto novo do navegador → IndexedDB vazio, sem estado entre testes.
- Projetos: `chromium-desktop` e `firefox-desktop` (1280×800) e `chromium-mobile` (Pixel 7). Specs marcadas `@mobile` rodam só no celular; `@desktop`, só nos desktops.

## Regras

- Toda correção de bug começa por um teste que reproduz o problema.
- Testes de E2E nunca dependem da internet.
- Acessibilidade das telas principais é verificada com `@axe-core/playwright`.
