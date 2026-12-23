---
title: 'GHZLog'
tagline: 'Logistics and management SaaS for carriers'
period: '2026 – present'
role: 'CTO · Full Stack & Architecture'
stack: ['PHP', 'Laravel', 'MariaDB', 'Docker', 'Node.js', 'TypeScript', 'GitHub Actions']
highlights:
  [
    'Decoupled payments service with idempotency',
    'Docker images promoted from staging to production',
    'Pipeline with secret-leak detection',
  ]
featured: true
order: 1
# TODO(links): fill in public demo/code URLs when available
links:
  demo: null
  code: null
---

## Context

A logistics platform used by carriers and by drivers, who send documents from their phones over 3G/4G.

## What I built

- The whole platform in **PHP/Laravel**, **MariaDB** and **Docker**, with isolated staging and production environments.
- A **Node.js/TypeScript payments service** integrated with the **Asaas** gateway, with webhooks as the source of truth and **idempotent** handling of duplicate events.
- A **GitHub** pipeline (dev → staging → main) with unit tests, a per-file cognitive complexity limit and secret detection on commits.

## Result

Deploys moved from _scp_ to **Docker images tagged by commit hash** in GitHub Container Registry — the exact image tested in staging is promoted to production.
