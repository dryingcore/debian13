---
title: 'Clínica Pró-Vida · Tasy'
tagline: 'Integração com o ERP hospitalar Tasy (Philips)'
period: 'jan – jun 2026'
role: 'Full Stack · Inovabot'
stack: ['TypeScript', 'Oracle', 'SMB/Samba']
highlights:
  ['Ingestão direta no Oracle', 'Fim de fluxos manuais', 'Evidências em servidores Windows via SMB']
featured: false
order: 5
# TODO(links): fill in public demo/code URLs when available
links:
  demo: null
  code: null
---

## Contexto

Clínica que dependia de fluxos manuais para alimentar o ERP hospitalar **Tasy (Philips)**.

## O que construí

- Camada de abstração em **TypeScript** para o ERP, com **ingestão direta no Oracle**, preservando a integridade transacional dos dados clínicos.
- Módulo de armazenamento de evidências em servidores Windows via **SMB/Samba**, usando binários nativos do sistema operacional.

## Resultado

Eliminação dos fluxos manuais de entrada de dados.
