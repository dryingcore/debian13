# Arquitetura do shell

O shell (`apps/web/src/shell`) desenha o SO a partir dos stores do kernel. Ele não guarda regras de negócio: lê estado com `useKernelStore` e chama comandos do kernel.

## Sessão

`SessionRoot` escolhe a tela pelo estado de `kernel.session` e expõe `data-session-state` (usado pelos testes E2E):

```mermaid
stateDiagram-v2
  [*] --> booting: primeira visita / bootAnimation=always
  [*] --> login: visitas seguintes / bootAnimation=never
  [*] --> desktop: ?boot=skip ou ?open=
  booting --> login: GRUB (1 s) → Plymouth (1,5 s)
  login --> desktop: "Entrar" (grava system.hasBooted)
  desktop --> locked: Bloquear
  locked --> desktop: clique, tecla ou deslizar para cima
  desktop --> login: Sair
  desktop --> off: Desligar
  desktop --> booting: Reiniciar
  off --> booting: botão Ligar
```

| Tela        | Componente         | Detalhes                                                               |
| ----------- | ------------------ | ---------------------------------------------------------------------- |
| GRUB        | `GrubScreen`       | Contagem de 1 s; qualquer tecla/clique avança                          |
| Plymouth    | `PlymouthScreen`   | Logo do Debian; `Esc` alterna o log no estilo systemd (`bootLogLines`) |
| Login (GDM) | `LoginScreen`      | Avatar (`~/.face`), nome do perfil, botão "Entrar"                     |
| Bloqueio    | `LockScreen`       | Hora e data grandes; desbloqueia com clique, tecla ou gesto para cima  |
| Desligado   | `PoweredOffScreen` | Botão de energia que religa (volta ao boot)                            |

No estado `desktop`, `useFormFactor()` decide entre `DesktopShell` (GNOME) e `PhoshShell` (celular, < 768 px).

## Janelas

`WindowLayer` renderiza as janelas na ordem de empilhamento do kernel e mantém a área de trabalho (`setWorkArea`) sincronizada com o espaço livre entre os painéis. Cada `WindowFrame`:

- é um `role="dialog"` com `aria-label` igual ao título, e expõe `data-window-id`, `data-app-id`, `data-state` e `data-focused`;
- tem barra de título no estilo libadwaita (título centralizado, minimizar / maximizar-restaurar / fechar) — duplo clique alterna maximizar;
- **arraste sem re-render:** durante o gesto só o `transform` do elemento muda; o kernel recebe a posição final no `pointerup`. Ao chegar no topo ou nas laterais aparece a prévia (`SnapPreview`) e, ao soltar, a janela maximiza ou ocupa meia tela. Arrastar uma janela maximizada a restaura sob o cursor;
- 8 alças de redimensionamento (`resizeRect`, com tamanho mínimo do manifesto), também aplicadas direto no estilo e gravadas no fim;
- carrega o programa sob demanda (`manifest.load()` + `Suspense`) e o isola num _error boundary_: se o programa travar, aparece "O aplicativo X travou" com "Fechar" e "Reiniciar", e o resto do SO segue funcionando.

O `ProgramContext` de cada janela é montado por `buildProgramContext` (kernel + id da janela + tradução + formato da tela).

## Barra superior

`TopBar` (32 px, sempre escura) tem três áreas: "Atividades" + nome do app focado; relógio que abre o calendário com a central de notificações; e o menu do sistema (configurações rápidas). As configurações rápidas alteram as Configurações do kernel diretamente (volume/mudo, estilo escuro, idioma) e trazem o menu de energia (Bloquear, Sair, Reiniciar, Desligar → `kernel.session`). Novas notificações aparecem por 5 s como banners (`NotificationToasts`) e ficam listadas no calendário.

## Dock

`Dock` mostra os apps fixados (`dock.pinned`, ou `pinnedByDefault` dos manifestos), um separador e os apps abertos não fixados, com um ponto por janela. Regras puras em `dock-model.ts`:

- clique: abre se estiver fechado, minimiza se estiver focado, senão traz a janela mais recente para frente;
- menu de contexto: "Nova janela" (apps de múltiplas instâncias), "Fixar/Desafixar", "Fechar" (todas as janelas do app);
- a área de trabalho desconta a altura da dock (`dockReservedHeight`), exceto com _intellihide_: nesse modo a dock some quando uma janela a sobrepõe e volta quando o ponteiro encosta na borda inferior.

## Desktop: papel de parede e ícones

- `Wallpaper` lê o arquivo do VFS (`resolveWallpaper`) e usa uma _object URL_. Valores `builtin:<id>` apontam para `~/Pictures/Wallpapers` (versão vertical da Ceratopsian no celular); arquivo inválido ou apagado volta ao padrão do Debian 13.
- `DesktopIcons` mostra "Pasta pessoal", "Lixeira" (cheia quando há itens) e cada arquivo de `~/Desktop` (atalhos `.desktop` com nome localizado). Posições ficam em `~/.config/desktop-icons.json` e são preenchidas por `layoutIcons` (coluna a coluna).
- Interações: clique seleciona (Ctrl/Shift soma), retângulo de seleção, duplo clique/Enter abre, arrastar move na grade, soltar sobre a Lixeira ou `Delete` envia para a lixeira; menu de contexto com "Nova pasta", "Novo documento" e, quando os apps existirem, "Mudar plano de fundo…" e "Abrir no terminal".

## Atividades, busca e atalhos

- **Visão de Atividades** (`ActivitiesOverview`): janelas como cartões em escala (clique foca, × fecha), busca com foco automático e botão "Mostrar aplicativos" com a grade paginada (`AppGrid`). Digitar no desktop vazio já abre a visão filtrando.
- **Busca unificada** (`searchAll`): ignora acentos e maiúsculas, prefixo vale mais que trecho; resultados em ordem apps → páginas das Configurações (com palavras-chave) → arquivos da pasta pessoal (`createFileIndex`, sem itens ocultos, cache invalidado a cada `fs:changed`). Enter abre o primeiro resultado.
- **Alt+Tab** (`AltTabSwitcher`): segurar Alt e repetir Tab percorre os apps na ordem de foco; soltar Alt foca.
- **Atalhos** (`matchShortcut` + `useShortcuts`):

| Atalho       | Alternativa (navegador costuma capturar Super) | Ação                        |
| ------------ | ---------------------------------------------- | --------------------------- |
| `Super`      | `Alt+F1`                                       | Atividades                  |
| `Super+A`    | botão da dock                                  | Grade de aplicativos        |
| `Alt+Tab`    | —                                              | Alternar apps               |
| `Super+↑`    | `Ctrl+Alt+↑`                                   | Maximizar/restaurar         |
| `Super+←/→`  | `Ctrl+Alt+←/→`                                 | Meia tela                   |
| `Ctrl+Alt+T` | —                                              | Terminal (quando instalado) |
| `Ctrl+Q`     | —                                              | Fechar a janela focada      |

## Modo Phosh (celular)

Com largura menor que 768 px, `SessionRoot` usa `PhoshShell` e `PhoshLockScreen` (que também substitui o login). Detalhes e motivação no [ADR 0009](../decisoes-tecnicas/0009-phosh-mobile.md). `WindowLayer` recebe `forceMaximized`: as janelas ocupam toda a área entre as barras e só mostram o botão de fechar.
