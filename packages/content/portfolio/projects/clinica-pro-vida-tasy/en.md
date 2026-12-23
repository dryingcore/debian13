---
title: 'Clínica Pró-Vida · Tasy'
tagline: 'Integration with the Tasy (Philips) hospital ERP'
period: 'Jan – Jun 2026'
role: 'Full Stack · Inovabot'
stack: ['TypeScript', 'Oracle', 'SMB/Samba']
highlights:
  [
    'Direct Oracle ingestion',
    'Manual flows removed',
    'Evidence storage on Windows servers over SMB',
  ]
featured: false
order: 5
# TODO(links): fill in public demo/code URLs when available
links:
  demo: null
  code: null
---

## Context

A clinic that relied on manual steps to feed the **Tasy (Philips)** hospital ERP.

## What I built

- A **TypeScript** abstraction layer for the ERP with **direct Oracle ingestion**, preserving the transactional integrity of clinical data.
- An evidence storage module on Windows servers over **SMB/Samba**, using the operating system's native binaries.

## Result

Manual data-entry flows eliminated.
