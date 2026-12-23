# Programas

Cada programa é uma pasta em `apps/web/src/programs/<id>/`, com um `manifest.ts` (`defineProgram`) e um componente que recebe `{ ctx: ProgramContext }`. Programas só falam com o SO pelo SDK (`programs/sdk`). A fronteira é verificada pelo ESLint (ver [Convenções](../desenvolvimento/convencoes.md)).

## Catálogo

`programs/catalog` define a ordem de registro, que também é a ordem da grade de aplicativos:

| #   | id                | Nome                       | Fixado na dock | Instância única |
| --- | ----------------- | -------------------------- | -------------- | --------------- |
| 1   | `files`           | Arquivos                   | sim            | não             |
| 2   | `about`           | Sobre mim                  | sim            | sim             |
| 3   | `projects`        | Projetos                   | sim            | sim             |
| 4   | `terminal`        | Terminal                   | sim            | não             |
| 5   | `text-editor`     | Editor de texto            | não            | não             |
| 6   | `image-viewer`    | Imagens                    | não            | não             |
| 7   | `document-viewer` | Visualizador de documentos | não            | não             |
| 8   | `contact`         | Contato                    | não            | sim             |
| 9   | `settings`        | Configurações              | sim            | sim             |

## Tipos de arquivo (MIME)

O primeiro programa do catálogo que declara um tipo é o aplicativo padrão dele ("Abrir"); os demais aparecem em "Abrir com".

| Tipo                                              | Programa padrão   |
| ------------------------------------------------- | ----------------- |
| `inode/directory`                                 | `files`           |
| `text/plain`, `text/markdown`, `application/json` | `text-editor`     |
| `image/*`                                         | `image-viewer`    |
| `application/pdf`                                 | `document-viewer` |

Um arquivo sem programa associado abre o diálogo "Abrir com" vazio, com uma mensagem.

## Como cada app usa o SDK

| Programa        | O que usa                                                                                                                                                                     |
| --------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Sobre mim       | `portfolioFor(ctx)` (perfil, texto, experiência e habilidades no idioma atual); `openPath` para o currículo; abre `projects` com `launch`                                     |
| Projetos        | `portfolioFor(ctx)` para a lista e o filtro por tecnologia; "Abrir pasta" chama `openPath(~/Projects/<slug>)`; botões de demo e código só aparecem quando o link não é `null` |
| Contato         | Dados públicos do perfil; copia o e-mail para a área de transferência e confirma com `notify`                                                                                 |
| Terminal        | `fs` (leitura, escrita e `watch`), `launch`/`openPath` (`open`, `xdg-open`), configurações (`theme`, `lang`) e `t` para as mensagens                                          |
| Editor de texto | `fs.readFile`/`writeFile` e `fs.watch` (recarrega abas limpas quando outro app muda o arquivo); pré-visualização de Markdown sanitizada                                       |
| Imagens         | `useDirectory` para navegar pela pasta da imagem; grava o plano de fundo nas configurações de aparência                                                                       |
| Visualizador    | Lê o PDF do VFS e o renderiza com pdf.js (worker na mesma origem); mostra "Currículo indisponível" quando o build não tem o PDF (`data-cv-available`)                         |

## Primeira visita

Na primeira visita, `useWelcome` abre o "Sobre mim" e grava `welcomeShown` nas configurações. Em visitas seguintes isso não acontece. `?welcome=0` desativa a abertura automática: é um recurso de URL para testes e demonstrações, sem botão na interface.

## Idioma

Os apps do portfólio leem o conteúdo a cada render pelo `ctx.locale`, então trocar o idioma em Configurações atualiza na hora as janelas já abertas.

Ver também: [Como criar um programa](../desenvolvimento/como-criar-um-programa.md) · [Módulo Terminal](../modulos/terminal.md) · [ADR 0006](../decisoes-tecnicas/0006-terminal-simulado-e-vm.md).
