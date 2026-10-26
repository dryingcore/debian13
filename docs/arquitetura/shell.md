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
