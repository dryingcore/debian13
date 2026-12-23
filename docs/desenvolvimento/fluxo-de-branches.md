# Fluxo de branches e CI

## Branches

| Branch    | Papel                                     | Recebe PR de                |
| --------- | ----------------------------------------- | --------------------------- |
| `dev`     | Integração (branch padrão do repositório) | qualquer branch de trabalho |
| `homolog` | Homologação: o que vai para produção      | somente `dev`               |
| `main`    | Produção                                  | somente `homolog`           |

O caminho é sempre **branch de trabalho → `dev` → `homolog` → `main`**. Uma correção urgente segue o mesmo caminho, com PRs curtos em sequência.

Nas três branches, os rulesets do GitHub:

- proíbem push direto, force-push e exclusão da branch;
- exigem PR com todas as conversas resolvidas;
- exigem que os checks obrigatórios passem.

Em `dev` o merge pode ser merge commit ou squash. Nas promoções (`dev → homolog` e `homolog → main`) só se usa merge commit, para que as branches continuem compartilhando o histórico.

O GitHub não sabe restringir a branch de origem de um PR, então o job **`branch flow`** do CI faz essa checagem e é um check obrigatório. Ele recusa:

- PR para `homolog` que não venha de `dev`;
- PR para `main` que não venha de `homolog`;
- PR de fork para essas duas branches;
- `main` voltando para `dev`.

## Pipelines

Todos rodam em PRs e pushes para `dev`, `homolog` e `main`. Os comandos são os mesmos do `Makefile`, sempre em Docker, então o resultado local é o mesmo do CI.

| Workflow       | Job                 | O que verifica                                                                                                |
| -------------- | ------------------- | ------------------------------------------------------------------------------------------------------------- |
| `ci.yml`       | `branch flow`       | Origem e destino do PR seguem o fluxo acima                                                                   |
|                | `lint`              | ESLint (com as fronteiras de arquitetura), Prettier e TypeScript (`make lint`)                                |
|                | `unit`              | Vitest de todos os pacotes (`make test`)                                                                      |
|                | `infra`             | Hadolint nos Dockerfiles, `docker compose config` em todos os ambientes, `caddy validate`, imagem de produção |
|                | `e2e (…)`           | Playwright contra o build de produção, um job por projeto: Chromium desktop, Firefox desktop e celular        |
| `security.yml` | `dependency audit`  | `pnpm audit` em todas as dependências, inclusive as de desenvolvimento                                        |
|                | `secret scan`       | Gitleaks no histórico inteiro                                                                                 |
|                | `dependency review` | Dependências novas ou atualizadas no PR, com vulnerabilidade moderada ou acima                                |
| `codeql.yml`   | `codeql (…)`        | Análise estática de segurança do TypeScript e dos próprios workflows                                          |

`security.yml` e `codeql.yml` também rodam toda segunda-feira, para pegar vulnerabilidades publicadas depois da última mudança. O Dependabot abre PRs semanais para `dev` com atualizações de npm, GitHub Actions e imagens Docker.

Quando um E2E falha, o relatório do Playwright fica disponível como artefato do job por 7 dias.

## Antes de abrir um PR

```bash
make lint && make test && make e2e
```

Para rodar só um navegador: `make e2e E2E_ARGS="--project=firefox-desktop"`.
