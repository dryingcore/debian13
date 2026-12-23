# Módulo Terminal (`apps/web/src/programs/terminal`)

Shell simulado no estilo bash, integrado ao sistema de arquivos e aos apps do SO. A lógica fica separada da interface (xterm.js), então é testada sem navegador.

## Camadas

| Pasta               | Papel                                                                                                                      |
| ------------------- | -------------------------------------------------------------------------------------------------------------------------- |
| `shell/lexer.ts`    | Texto → tokens. Aspas simples literais, aspas duplas com `$VAR`, `\` escapa, `~` no início da palavra vira `$HOME`         |
| `shell/parser.ts`   | Tokens → pipelines (`\|`), redirecionamento final (`>`/`>>`) e separadores (`;`, `&&`)                                     |
| `shell/executor.ts` | `createShell()`: executa pipelines, liga stdout → stdin, grava redirecionamentos no VFS, mantém `$?`, `$PWD` e o histórico |
| `commands/`         | Um arquivo por grupo de comandos; cada comando implementa `Command`                                                        |

## Comandos

| Grupo (`commands/`) | Comandos                                                                                                         |
| ------------------- | ---------------------------------------------------------------------------------------------------------------- |
| `files.ts`          | `ls`, `cd`, `pwd`, `cat`, `less`, `head`, `tail`, `touch`, `mkdir`, `rm`, `mv`, `cp`, `tree`, `find`             |
| `text.ts`           | `echo`, `grep`                                                                                                   |
| `system.ts`         | `clear`, `history`, `whoami`, `hostname`, `uname`, `date`, `uptime`, `ps`, `kill`, `theme`, `lang`, `vm`, `exit` |
| `portfolio.ts`      | `open`/`xdg-open` (app ou caminho), `apt install doom` (simulação; abre o DOOM quando ele existir), `neofetch`   |
| `index.ts`          | `help`, `man`                                                                                                    |

`rm -r /` é recusado. `ps` mostra só o próprio shell, e `kill` só aceita o PID dele, porque programas não enxergam a tabela de processos do kernel. Tab completa comandos e caminhos (`completion.ts`).

## Gramática suportada

```
linha     := pipeline ((';' | '&&') pipeline)*
pipeline  := comando ('|' comando)* (('>' | '>>') arquivo)?
comando   := palavra+
```

Variáveis: `$HOME`, `$USER`, `$PWD`, `$?` (também `${NOME}`).

## Erros

- Comando inexistente → `nome: comando não encontrado` (código 127).
- Programas que só existiriam num Linux real (`python3`, `gcc`, `node`, `git`, `sudo`, `vim`…, lista em `shell/executor.ts`) → mensagem explicando que o shell é simulado e sugerindo `vm` (código 127).
- Aspas não fechadas e operadores soltos → erro de sintaxe no estilo do bash (código 2); o shell nunca lança exceção para a interface.

## Como adicionar um comando

1. Implemente `Command` (`name`, `summaryKey` com a descrição em i18n, `run(ctx)` devolvendo o código de saída).
2. Use `ctx.resolve(caminho)` para caminhos, `ctx.stdout`/`ctx.stderr` para saída e `ctx.program` (ProgramContext) para o VFS, apps e configurações.
3. Mensagens de erro vêm de `terminal.errors.*` no i18n, no padrão do coreutils.
4. Registre o comando em `commands/index.ts` e escreva o teste com o shell em memória.

Por que um shell simulado e não uma VM: [ADR 0006](../decisoes-tecnicas/0006-terminal-simulado-e-vm.md).
