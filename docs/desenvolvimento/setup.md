# Setup do ambiente

## Pré-requisitos

- **Docker** (testado com 20.10) e **docker compose** v2 ou `docker-compose` 1.29
- **Make**
- Opcional, para rodar ferramentas fora do Docker: Node 22.12+ (o projeto usa Node 24 nas imagens) e `corepack enable`

## Primeira execução

```bash
cp .env.example .env      # ajuste portas/rede se precisar
make dev                  # sobe Vite + Caddy em https://os.localhost
make trust                # (outro terminal) exporta a CA local para o navegador confiar no HTTPS
```

Navegadores modernos resolvem `*.localhost` para a própria máquina: não é preciso editar `/etc/hosts`.

## Variáveis do `.env`

| Variável         | Padrão         | Quando mudar                                                                                |
| ---------------- | -------------- | ------------------------------------------------------------------------------------------- |
| `HTTP_PORT`      | `80`           | Se outra aplicação já usa a porta 80 (ex.: `8080`)                                          |
| `HTTPS_PORT`     | `443`          | Se a 443 estiver ocupada; acesse `https://os.localhost:<porta>`                             |
| `DOCKER_NETWORK` | `default`      | Use `host` se os containers não conseguem acessar a internet durante o build (VPN/firewall) |
| `SITE_HOST`      | `os.localhost` | Apenas em produção, com domínio real                                                        |

## Comandos

| Comando              | O que faz                                                                   |
| -------------------- | --------------------------------------------------------------------------- |
| `make dev`           | Ambiente de desenvolvimento com HMR                                         |
| `make up`            | Build de produção (arquivos estáticos servidos pelo Caddy) em segundo plano |
| `make down`          | Para tudo                                                                   |
| `make test`          | Testes unitários (Vitest) dentro do Docker                                  |
| `make lint`          | ESLint + Prettier + checagem de tipos dentro do Docker                      |
| `make e2e`           | Testes de ponta a ponta (Playwright) contra o build de produção             |
| `make trust`         | Exporta a CA local do Caddy                                                 |
| `make vendor-assets` | Baixa novamente ícones e papéis de parede de terceiros                      |

Fora do Docker (mais rápido no dia a dia): `pnpm install`, `pnpm test`, `pnpm lint`.
