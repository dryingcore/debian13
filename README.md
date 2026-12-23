# Debian Portfolio OS

[![CI](https://github.com/dryingcore/debian13/actions/workflows/ci.yml/badge.svg?branch=main)](https://github.com/dryingcore/debian13/actions/workflows/ci.yml) [![Security](https://github.com/dryingcore/debian13/actions/workflows/security.yml/badge.svg?branch=main)](https://github.com/dryingcore/debian13/actions/workflows/security.yml) [![CodeQL](https://github.com/dryingcore/debian13/actions/workflows/codeql.yml/badge.svg?branch=main)](https://github.com/dryingcore/debian13/actions/workflows/codeql.yml)

Portfólio pessoal em forma de **Debian GNU/Linux 13 com GNOME** rodando no navegador: boot com GRUB e Plymouth, login, desktop com dock e Atividades, gerenciador de arquivos, Configurações e um modo **Phosh** para celular — tudo feito do zero em TypeScript/React, com um núcleo de SO testável e independente da interface.

## Rodando

Pré-requisitos: **Docker** e **Make**.

```bash
cp .env.example .env   # ajuste portas/rede se precisar
make dev               # https://os.localhost (Vite + HMR atrás do Caddy)
make trust             # exporta a CA local para o navegador confiar no HTTPS
```

| Comando                 | O que faz                                                         |
| ----------------------- | ----------------------------------------------------------------- |
| `make dev`              | Ambiente de desenvolvimento                                       |
| `make up` / `make down` | Build de produção local (estáticos no Caddy) / parar              |
| `make test`             | Testes unitários                                                  |
| `make lint`             | ESLint (com fronteiras de arquitetura), Prettier e tipos          |
| `make e2e`              | Testes de ponta a ponta (Playwright: Chromium, Firefox e celular) |

Links diretos: `https://os.localhost/?open=files&path=/home/gabriel/Projects` ou `?open=settings&path=appearance`.

## Estrutura

```
apps/web          SPA: plataforma (adapters), shell (GNOME/Phosh) e programas
packages/kernel   domínio do SO em TS puro: janelas, processos, VFS, lixeira, sessão, configurações
packages/ui       design system inspirado no libadwaita
packages/i18n     catálogos tipados pt-BR / en
packages/content  conteúdo do portfólio e gerador do "disco" base
infra/            Caddy e Dockerfiles
e2e/              testes Playwright
docs/             documentação (arquitetura, ADRs, módulos, testes, operação)
```

## Contribuindo

PRs vão para `dev`; daí seguem para `homolog` e depois para `main`. O fluxo e os checks do CI estão em [docs/desenvolvimento/fluxo-de-branches.md](docs/desenvolvimento/fluxo-de-branches.md).

## Licença

Código sob a [licença MIT](LICENSE). Ícones, papéis de parede e fontes de terceiros mantêm as licenças próprias, listadas em [THIRD_PARTY_NOTICES.md](THIRD_PARTY_NOTICES.md).

Documentação completa em [docs/README.md](docs/README.md). Créditos de ícones, papéis de parede e fontes em [THIRD_PARTY_NOTICES.md](THIRD_PARTY_NOTICES.md).
