# 0010 — Caddy na frente de tudo, com HTTPS também em localhost

- **Status:** aceita
- **Data:** 2026-10-26

## Contexto

O SO precisa de HTTPS (APIs do navegador, CSP, e no subprojeto 3 um proxy em outra origem para isolar conteúdo de terceiros). Queremos que desenvolvimento e produção se comportem igual e que a máquina de quem desenvolve precise só de Docker e Make.

## Decisão

- **Caddy** como servidor único: TLS automático, compressão, cabeçalhos de segurança e arquivos estáticos da SPA. Em desenvolvimento faz proxy para o Vite (`CADDY_MODE=dev`); em produção serve o `dist/` (`CADDY_MODE=static`).
- Hosts `*.localhost` (`os.localhost`, futuramente `proxy.localhost`) com `tls internal`: navegadores resolvem `*.localhost` para a própria máquina, então não há edição de `/etc/hosts`, e as origens já são separadas como em produção.
- `make` como ponto de entrada; compose files compatíveis com `docker-compose` 1.29 (sem `include`/`develop`).

## Alternativas consideradas

- **Nginx** — maduro, mas exige gerenciar certificados manualmente (certbot) e mais configuração.
- **Traefik** — ótimo para muitos serviços dinâmicos; configuração por labels é mais verbosa para este caso.
- **HTTP puro em desenvolvimento** — mais simples, mas esconderia problemas de CSP, cookies e origens que só aparecem em HTTPS.

## Consequências

- É preciso confiar na CA local do Caddy (`make trust`) para o navegador não alertar.
- Testes E2E rodam no mesmo namespace de rede do Caddy, já que `*.localhost` sempre aponta para loopback.
- Para produção basta trocar `SITE_HOST` e remover `tls internal` (ver `docs/operacao/deploy-vps.md`).
