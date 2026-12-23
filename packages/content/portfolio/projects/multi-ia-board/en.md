---
title: 'Multi-IA Board'
tagline: 'Multi-tenant management with extensible kanban boards'
period: 'Jul 2026 – present'
role: 'Project Lead · Inovabot'
stack: ['TypeScript', 'React', 'Drizzle ORM', 'Zod', 'OpenAPI', 'Docker Compose']
highlights:
  [
    'Board load ~1.3 s → ~47 ms (≈27x)',
    'Audit trail and role/department access',
    'Used by 3 companies',
  ]
featured: true
order: 2
# TODO(links): fill in public demo/code URLs when available
links:
  demo: null
  code: null
---

## Context

A multi-tenant management platform with extensible kanban boards, used by 3 companies.

## What I built

- Architecture, stack and **multi-tenant data model** from scratch: layered **TypeScript** (domain, use cases, infrastructure), **Drizzle ORM**, **Zod** and **Swagger/OpenAPI** contracts.
- Role- and department-based access control with an **audit trail**; card creation with **transactions and locks** to keep ordering consistent under concurrency.
- A **React** front end with efficient auto-refresh, progressive back-off after failures and permission sync without logging in again.
- **Docker Compose** (front, back, database and migrator) with a migration checker; unit, integration and E2E tests.

## Result

Board load cut from **~1.3 s to ~47 ms (≈27x)** with indexes, scoped queries and in-memory grouping.
