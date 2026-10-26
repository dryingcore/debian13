# Deploy em uma VPS (guia futuro)

O projeto já roda em produção local com `make up`. Para publicar:

1. **Servidor:** uma VPS com Docker e Make (Hetzner, DigitalOcean, Oracle Free Tier…). Libere as portas 80 e 443 no firewall.
2. **DNS:** aponte `seudominio.com` (e, no subprojeto 3, `proxy.seudominio.com`) para o IP da VPS.
3. **Configuração:** no `.env` da VPS defina `SITE_HOST=seudominio.com`, `HTTP_PORT=80`, `HTTPS_PORT=443`.
4. **Certificado público:** remova `tls internal` de `infra/caddy/Caddyfile` (ou torne-o condicional). O Caddy obtém e renova certificados Let's Encrypt automaticamente.
5. **Subir:** `git pull && make up`. Atualizações seguem o mesmo comando; a imagem é reconstruída e o container recriado.
6. **Acompanhar:** `make logs`; o healthcheck do Caddy marca o container como `healthy`.

Backups não são necessários: o servidor não guarda estado dos visitantes (tudo fica no navegador de cada um). Os volumes `caddy-data`/`caddy-config` só guardam certificados.
