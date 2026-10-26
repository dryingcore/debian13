# Convenções

## Idiomas

- **Código** (identificadores, comentários, mensagens de commit): inglês.
- **Documentação** em `/docs`: português (pt-BR).
- **Texto visível ao usuário**: somente via `@portfolio/i18n`, sempre em pt-BR e en. Nada de string literal na UI.

## Pacotes

| Pacote               | Caminho            | Papel                                             |
| -------------------- | ------------------ | ------------------------------------------------- |
| `@portfolio/kernel`  | `packages/kernel`  | Domínio do SO em TypeScript puro (sem React/DOM)  |
| `@portfolio/i18n`    | `packages/i18n`    | Catálogos tipados pt-BR/en e formatação           |
| `@portfolio/ui`      | `packages/ui`      | Design system (tokens, tema, ícones, componentes) |
| `@portfolio/content` | `packages/content` | Conteúdo do portfólio e gerador do disco base     |
| `@portfolio/web`     | `apps/web`         | SPA: plataforma, shell e programas                |

Pacotes internos são consumidos como código-fonte (`"exports": { ".": "./src/index.ts" }`), sem etapa de build própria. O alias `@portfolio/*` é resolvido por `paths` em `tsconfig.base.json`.

## Camadas e fronteiras

As dependências apontam sempre para dentro. A regra `boundaries/dependencies` (configurada em `tooling/eslint/boundaries.ts`) quebra o lint quando uma camada importa o que não deve. Tudo que não está liberado é proibido, inclusive bibliotecas externas no kernel.

| Elemento          | Caminho                         | Pode importar                                                            |
| ----------------- | ------------------------------- | ------------------------------------------------------------------------ |
| `kernel`          | `packages/kernel/src`           | `kernel`; externos `zustand`, `valibot`                                  |
| `i18n`            | `packages/i18n/src`             | `i18n`                                                                   |
| `ui`              | `packages/ui/src`               | `ui` + bibliotecas externas                                              |
| `content`         | `packages/content/src`          | `content`, `kernel` (tipos)                                              |
| `web-platform`    | `apps/web/src/platform`         | `kernel`, `i18n`, `ui`, `content`, `program-sdk`                         |
| `program-sdk`     | `apps/web/src/programs/sdk`     | `kernel`, `i18n`, `ui`                                                   |
| `program-catalog` | `apps/web/src/programs/catalog` | `program`, `program-sdk`, `kernel`                                       |
| `program`         | `apps/web/src/programs/<id>`    | `program-sdk`, `ui`, `i18n`, `kernel`, o próprio programa                |
| `web-shell`       | `apps/web/src/shell`            | `web-platform`, `program-catalog`, `program-sdk`, `kernel`, `ui`, `i18n` |

`apps/web/src/main.tsx` e `App.tsx` são o ponto de composição e não pertencem a nenhuma camada.

Os testes da regra ficam em `tooling/eslint/boundaries.test.ts` e usam uma árvore espelho em `tooling/eslint/__fixtures__`. Ao criar uma camada nova, atualize a tabela acima, a configuração e os testes.

## Commits

[Conventional Commits](https://www.conventionalcommits.org/): `feat(kernel): …`, `fix(files): …`, `docs: …`, `test(e2e): …`, `build: …`, `chore: …`.
