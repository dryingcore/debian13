# 0011 — Conteúdo versionado no repositório

- **Status:** aceita
- **Data:** 2026-10-26

## Contexto

O conteúdo do portfólio (perfil, projetos, currículo) muda poucas vezes por ano. Precisamos decidir onde ele vive e como chega ao "disco" do SO.

## Decisão

Arquivos Markdown/JSON em `packages/content`, versionados no git. No build, `buildBaseDisk` gera um manifesto (`virtual:base-disk`) e arquivos estáticos com hash no nome (`/disk/<hash>-<nome>`), montados pelo VFS como camada somente leitura. O plugin do Vite serve os arquivos em desenvolvimento e os emite no build.

## Alternativas consideradas

- **CMS/painel admin com banco** — editar sem commit, mas exige backend, autenticação e banco para algo raramente atualizado.
- **Dados ao vivo da API do GitHub** — atualização automática, mas depende de rate limit e de mais um serviço; pode ser somado depois.

## Consequências

- Sem banco nem backend de conteúdo; o histórico do conteúdo é o próprio git.
- Atualizar o portfólio exige commit e redeploy.
- O conteúdo é validado no build: perfil inválido quebra o build em vez de quebrar o site.
