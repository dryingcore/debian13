# Runbook — ambiente Docker local

## Serviços

| Serviço | Arquivo                          | Função                                                           |
| ------- | -------------------------------- | ---------------------------------------------------------------- |
| `caddy` | `compose.yaml` (+ dev/prod)      | HTTPS (`tls internal`), compressão, cabeçalhos de segurança, SPA |
| `web`   | `compose.dev.yaml`               | Vite dev server (HMR) — só em desenvolvimento                    |
| `tools` | `compose.yaml` (profile `tools`) | Lint e testes unitários                                          |

O Caddy escolhe o modo por `CADDY_MODE`: `dev` (proxy para `web:5173`) ou `static` (arquivos de `/srv/os`, cache imutável em `/assets` e `/disk`, CSP restritiva). Configuração em `infra/caddy/`.

## Imagem (`infra/docker/web.Dockerfile`)

`base` (Node 24 + corepack) → `deps` (`pnpm fetch` com cache + `install --offline`) → `dev` | `build` (`vite build`) → `runtime` (`caddy:2.11.7-alpine` + `dist/`). Em produção não há Node.

## Verificações rápidas

```bash
make up
curl -sk --resolve os.localhost:443:127.0.0.1 https://os.localhost/ | grep 'id="root"'
curl -skI --resolve os.localhost:443:127.0.0.1 https://os.localhost/qualquer/rota   # 200 (fallback SPA)
docker ps --filter name=caddy --format '{{.Status}}'                              # (healthy)
```

HMR em desenvolvimento: com `make dev` rodando e `https://os.localhost` aberto, editar `apps/web/src/App.tsx` atualiza a página sem recarregar.

## Problemas comuns

| Sintoma                                             | Causa provável                                    | Solução                                                  |
| --------------------------------------------------- | ------------------------------------------------- | -------------------------------------------------------- |
| `bind: address already in use` na porta 80/443      | Outro servidor web no host                        | `HTTP_PORT=8080` (e/ou `HTTPS_PORT`) no `.env`           |
| `pnpm fetch`/`apk` falham com "Host is unreachable" | Rede bridge do Docker sem internet (VPN/firewall) | `DOCKER_NETWORK=host` no `.env`                          |
| Navegador alerta certificado inválido               | CA local do Caddy não confiável                   | `make trust` e importe `caddy-local-root.crt`            |
| HMR não conecta                                     | Porta HTTPS diferente de 443                      | Defina `HTTPS_PORT` no `.env` (o Vite usa o mesmo valor) |
