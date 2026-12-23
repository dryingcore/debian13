---
title: 'Multi-IA Board'
tagline: 'Gestão multiempresa com quadros kanban extensíveis'
period: 'jul 2026 – atual'
role: 'Project Lead · Inovabot'
stack: ['TypeScript', 'React', 'Drizzle ORM', 'Zod', 'OpenAPI', 'Docker Compose']
highlights:
  [
    'Quadro de ~1,3 s para ~47 ms (≈27x)',
    'Trilha de auditoria e acesso por perfil/setor',
    'Em uso por 3 empresas',
  ]
featured: true
order: 2
# TODO(links): fill in public demo/code URLs when available
links:
  demo: null
  code: null
---

## Contexto

Plataforma multiempresa de gestão com quadros kanban extensíveis, em uso por 3 empresas.

## O que construí

- Arquitetura, stack e **modelagem multiempresa** do zero: **TypeScript** em camadas (domínio, casos de uso, infraestrutura), **Drizzle ORM**, **Zod** e contratos em **Swagger/OpenAPI**.
- Controle de acesso por perfil e setor com **trilha de auditoria**; criação de cards com **transação e lock** para manter a ordenação sob concorrência.
- Front-end em **React** com atualização automática eficiente, espera progressiva após falhas e sincronização de permissões sem novo login.
- **Docker Compose** (front, back, banco e migrador) com verificador de migrações; testes unitários, de integração e E2E.

## Resultado

Carregamento do quadro de **~1,3 s para ~47 ms (≈27x)** com índices, consultas restritas e agrupamento em memória.
