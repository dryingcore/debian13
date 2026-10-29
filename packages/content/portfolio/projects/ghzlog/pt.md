---
title: 'GHZLog'
tagline: 'SaaS de logística e gestão para transportadoras'
period: '2026 – atual'
role: 'CTO · Full Stack e Arquitetura'
stack: ['PHP', 'Laravel', 'MariaDB', 'Docker', 'Node.js', 'TypeScript', 'GitHub Actions']
highlights:
  [
    'Serviço de pagamentos desacoplado com idempotência',
    'Imagens Docker promovidas de homologação para produção',
    'Pipeline com detecção de vazamento de segredos',
  ]
featured: true
order: 1
# TODO(links): fill in public demo/code URLs when available
links:
  demo: null
  code: null
---

## Contexto

Plataforma de logística usada por transportadoras e também por motoristas, que enviam documentos pelo celular em redes 3G/4G.

## O que construí

- Plataforma completa em **PHP/Laravel**, **MariaDB** e **Docker**, com ambientes de homologação e produção isolados.
- Serviço de **pagamentos em Node.js/TypeScript** integrado ao gateway **Asaas**, com webhooks como fonte de verdade e **idempotência** para eventos duplicados.
- Pipeline no **GitHub** (dev → homolog → main) com testes unitários, limite de complexidade cognitiva por arquivo e detecção de segredos em commits.

## Resultado

Deploy migrado de _scp_ para **imagens Docker versionadas por hash de commit** no GitHub Container Registry — a mesma imagem testada em homologação é promovida para produção.
