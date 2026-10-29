---
title: 'PreenchAI'
tagline: 'Processamento inteligente de documentos'
period: '2025 – atual'
role: 'Co-fundador e Desenvolvedor'
stack: ['TypeScript', 'BullMQ', 'Redis', 'Google Document AI']
highlights:
  [
    'Processamento em massa de 1 h para 17 min',
    'OCR para JSON tipado e validado',
    'Microsserviços tolerantes a falhas',
  ]
featured: true
order: 4
# TODO(links): fill in public demo/code URLs when available
links:
  demo: null
  code: null
---

## Contexto

Produto para extrair dados de documentos não estruturados em grande volume.

## O que construí

- Arquitetura de microsserviços orientada a eventos com **BullMQ (Redis)**, com tolerância a falhas.
- Pipeline de OCR com **Google Document AI**, convertendo documentos em **JSON tipado e validado**.
- Métricas operacionais para análise de gargalos.

## Resultado

Processamento em massa reduzido de **1 hora para 17 minutos** com execução assíncrona e paralela.
