# 0003 — Sistema de arquivos em overlay com IndexedDB

- **Status:** aceita
- **Data:** 2026-10-26

## Contexto

O "disco" do SO precisa conter o conteúdo do portfólio (versionado no repositório) e, ao mesmo tempo, deixar o visitante criar, editar e apagar arquivos — que devem sobreviver a um recarregamento, sem servidor e sem nunca corromper o conteúdo original.

## Decisão

Um **OverlayFS** no kernel:

- **camada base somente leitura** gerada no build a partir de `packages/content` (manifesto JSON + arquivos estáticos com hash);
- **camada gravável** por cima, atrás do port `WritableStore`, implementado em IndexedDB no navegador (e em memória nos testes ou quando o IndexedDB não está disponível);
- escrita sobre arquivo base faz _copy-up_; remoção de arquivo base grava _whiteout_;
- "Restaurar padrões" limpa só a camada gravável.

Caminhos são POSIX absolutos normalizados em NFC; erros usam códigos POSIX (`ENOENT`, `EEXIST`…) para o Terminal reproduzir as mensagens do coreutils. A lixeira segue a especificação freedesktop (`~/.local/share/Trash`).

## Alternativas consideradas

- **BrowserFS/ZenFS** — completo, mas grande e com API Node-like assíncrona/síncrona que não precisamos; o overlay próprio tem poucas centenas de linhas e é totalmente testado.
- **OPFS (Origin Private File System)** — API de arquivos real do navegador, mas sem suporte a camada base imutável e com diferenças entre navegadores.
- **localStorage** — limite de ~5 MB e só texto; inviável para imagens ou WADs.

## Consequências

- O conteúdo do portfólio nunca é perdido: no pior caso, "Restaurar padrões".
- Cota do navegador pode estourar ao importar arquivos grandes: o adapter traduz para `ENOSPC` e a UI avisa.
- Renomear diretórios do disco base copia a árvore para a camada do usuário (aceitável para o tamanho do conteúdo).
