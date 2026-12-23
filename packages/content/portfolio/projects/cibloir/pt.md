---
title: 'Cibloir'
tagline: 'Prospecção B2B para a França com IA'
period: 'out 2026 – atual'
role: 'Projeto próprio · desenvolvimento solo'
stack:
  ['Bun', 'Turborepo', 'Hono', 'React', 'BullMQ', 'PostgreSQL', 'PostGIS', 'Playwright', 'LiveKit']
highlights:
  [
    '6 serviços comunicando só por filas',
    'Auditoria de sites com LLM multimodal',
    '~80 arquivos de teste no CI',
  ]
featured: true
order: 3
# TODO(links): fill in public demo/code URLs when available
links:
  demo: null
  code: null
---

## Contexto

Plataforma de prospecção B2B para a França: busca no Google Maps, cruzamento com a base **SIRENE**, análise do site e mensagens de abordagem com IA. Interface em FR, PT-BR e EN.

## O que construí

- Monorepo **Bun + Turborepo** com API **Hono**, front **React** e 6 serviços que se comunicam **somente por filas BullMQ**, com payloads em schemas **Zod** compartilhados.
- Enriquecimento por área desenhada no mapa, cruzamento com SIRENE em **PostgreSQL + PostGIS** e score de 0 a 100, com filtros aplicados na leitura.
- Auditoria de sites com **Playwright** e **LLM multimodal** (Vercel AI SDK), com proteção **SSRF** a cada redirecionamento.
- Reuniões em **LiveKit** com agente oculto que transcreve ao vivo (**Deepgram**), detecta perguntas e sugere respostas.
- Chaves de terceiros cifradas com **AES-256-GCM**; campanhas de WhatsApp com limite diário; autenticação com Better Auth.

## Resultado

CI no GitHub Actions (lint, typecheck, checagem de chaves i18n, testes e build) com ~80 arquivos de teste, 15 de integração.
