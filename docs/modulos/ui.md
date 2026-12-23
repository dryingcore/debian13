# Módulo `@portfolio/ui`

Design system do SO: tokens visuais inspirados no **libadwaita** (GNOME), tema claro/escuro, ícones e componentes acessíveis. Não conhece o kernel nem i18n: todo texto chega por props.

## Tema e tokens

- `src/tokens/tokens.css` define as variáveis (`--window-bg`, `--headerbar-bg`, `--popover-bg`, `--accent-bg`, `--panel-bg`, `--dock-bg`, `--radius-window`, `--font-scale`, `--motion-scale`, …) para `:root[data-theme="light"|"dark"]`.
- `applyTheme(root, { theme, accent, largeText, reduceMotion })` escreve `data-theme` e as variáveis de destaque/escala. A plataforma web chama isso sempre que as Configurações mudam.
- `ACCENTS`: vermelho Debian (`#D70A53`, padrão) + paleta de destaque do GNOME 47.
- Animações devem usar `var(--duration)` (vira 0 com "reduzir animações").
- Fonte: Cantarell (OFL), via `@fontsource/cantarell`.

## Ícones

- `ICON_NAMES` / `type IconName`: ícones vendorizados (Papirus coloridos, Adwaita simbólicos). Simbólicos terminam em `-symbolic` e herdam `currentColor`.
- `<Icon name size? label? />`: sem `label` o ícone é decorativo (`aria-hidden`).
- Para adicionar um ícone: inclua a linha em `tooling/vendor/assets.manifest`, rode `make vendor-assets` e acrescente o nome em `src/icons/registry.ts` (o teste falha se faltar o arquivo).

## Componentes

| Componente                                                       | Notas de acessibilidade                                                                                          |
| ---------------------------------------------------------------- | ---------------------------------------------------------------------------------------------------------------- |
| `Button` (`default`, `suggested`, `destructive`, `flat`, `pill`) | `type="button"` por padrão                                                                                       |
| `IconButton`                                                     | `label` obrigatório (vira `aria-label` e tooltip)                                                                |
| `Popover`                                                        | Fecha com `Esc` e clique fora; foca o conteúdo e devolve o foco ao âncora                                        |
| `Menu` / `ContextMenu`                                           | `role="menu"`, setas/Home/End, Enter, Esc, busca por letra; o menu de contexto se reposiciona para caber na tela |
| `Switch`, `Slider`                                               | `role="switch"` / `role="slider"` com teclado                                                                    |
| `BoxedList` / `BoxedListRow`                                     | Lista em card do libadwaita; linhas ativáveis são botões                                                         |
| `SearchEntry`                                                    | Campo de busca com ícone e rótulo                                                                                |
| `Dialog`                                                         | `role="dialog"`, `aria-modal`, foco preso, `Esc` fecha                                                           |
| `ToastStack`                                                     | `role="status"` em região `aria-live`                                                                            |

`cx(...)` junta classes ignorando valores vazios (consultas a CSS Modules podem ser `undefined`).

### Componentes de conteúdo

| Componente | Notas                                                                                                 |
| ---------- | ----------------------------------------------------------------------------------------------------- |
| `Chip`     | Rótulo arredondado (tecnologias, áreas); com `onClick` vira botão de alternar (`aria-pressed`)        |
| `Card`     | Card do libadwaita; `article` estático ou botão quando clicável                                       |
| `RichText` | Renderiza HTML **já sanitizado** (o portfólio é sanitizado no build). É o único lugar que injeta HTML |
