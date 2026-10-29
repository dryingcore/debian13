---
title: 'Cibloir'
tagline: 'AI-assisted B2B prospecting for France'
period: 'Oct 2026 – present'
role: 'Own project · solo'
stack:
  ['Bun', 'Turborepo', 'Hono', 'React', 'BullMQ', 'PostgreSQL', 'PostGIS', 'Playwright', 'LiveKit']
highlights:
  [
    '6 services talking only through queues',
    'Website audits with a multimodal LLM',
    '~80 test files in CI',
  ]
featured: true
order: 3
# TODO(links): fill in public demo/code URLs when available
links:
  demo: null
  code: null
---

## Context

A B2B prospecting platform for France: Google Maps search, **SIRENE** registry matching, website analysis and AI-written outreach. UI in FR, PT-BR and EN.

## What I built

- A **Bun + Turborepo** monorepo with a **Hono** API, a **React** front end and 6 services that communicate **only through BullMQ queues**, with payloads in shared **Zod** schemas.
- Enrichment by an area drawn on the map, SIRENE matching in **PostgreSQL + PostGIS** and a 0–100 score, with filters applied at read time.
- Website audits with **Playwright** and a **multimodal LLM** (Vercel AI SDK), with **SSRF** protection on every redirect.
- **LiveKit** meetings with a hidden agent that transcribes live (**Deepgram**), detects questions and suggests answers.
- Third-party keys encrypted with **AES-256-GCM**; WhatsApp campaigns with daily limits; authentication with Better Auth.

## Result

GitHub Actions CI (lint, typecheck, i18n key checks, tests and build) with ~80 test files, 15 of them integration tests.
