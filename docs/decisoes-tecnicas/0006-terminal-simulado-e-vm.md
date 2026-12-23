# 0006 — Terminal simulado agora, VM real depois

- **Status:** aceita
- **Data:** 2026-12-23

## Contexto

Um portfólio em forma de Debian precisa de um Terminal: é o primeiro app que um desenvolvedor abre. Ele tem de responder rápido, funcionar offline, mexer nos mesmos arquivos que o app Arquivos e o Editor de texto, e não pode quebrar com entradas estranhas (aspas não fechadas, `rm -r /`, caminhos com acento).

Uma máquina Linux de verdade no navegador (v86) resolve "qualquer comando", mas custa dezenas de MB de imagem, segundos de boot e um sistema de arquivos separado do VFS do SO.

## Decisão

- O app **Terminal** é um **shell simulado em TypeScript**, inspirado no bash: lexer, parser e executor puros (`apps/web/src/programs/terminal/shell/`), comandos no estilo coreutils (`commands/`) e interface em xterm.js.
- Os comandos operam sobre o **VFS do kernel** via `ProgramContext`. Por isso, `touch x.txt` aparece no app Arquivos na hora, e `open`/`xdg-open` abrem apps e arquivos do SO.
- Programas que só existem num Linux real (`python3`, `gcc`, `node`, `git`, `sudo`, `vim`…) respondem com uma mensagem explicando que o shell é simulado e apontam para `vm`.
- A **VM real (v86)** chega no subprojeto 5 como um app separado. O comando `vm` hoje só avisa que ela está a caminho.

## Alternativas consideradas

- **Só a VM v86** — boot lento, download pesado e um sistema de arquivos que não conversa com o resto do SO. Fica como complemento, não como Terminal principal.
- **Shell real via WebAssembly (por exemplo, busybox em WASI)** — exigiria adaptar o VFS para WASI e ainda não traria integração com os apps (`open`, temas, idioma).
- **Terminal remoto (servidor com contêiner)** — custo de infraestrutura, superfície de ataque e dependência de rede para algo que é vitrine.

## Consequências

- O shell é testado sem navegador (testes unitários do lexer, parser, executor e de cada comando), e os erros seguem o formato `cmd: caminho: motivo`, traduzidos.
- A gramática é limitada de propósito: pipes, `>`/`>>`, `;`, `&&` e variáveis simples. Não há laços, funções nem subshells.
- Todo comando novo precisa de implementação própria. Ver [Módulo Terminal](../modulos/terminal.md).
- Quando a VM existir, `vm` passa a abri-la, e a mensagem dos programas simulados continua válida.
