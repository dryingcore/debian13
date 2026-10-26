# Módulo `@portfolio/content`

Conteúdo do portfólio versionado no repositório e o gerador do **disco base** (camada somente leitura do VFS).

## Arquivos

| Caminho             | O que é                                                       |
| ------------------- | ------------------------------------------------------------- |
| `profile.json`      | Nome exibido, usuário (`/home/<username>`), hostname e avatar |
| `assets/avatar.svg` | Foto/avatar (vira `~/.face`, como no Debian)                  |
| `desktop/*.desktop` | Atalhos do desktop; `{home}` é trocado pela pasta pessoal     |

## API

| Export                                                       | Descrição                                                                                                                     |
| ------------------------------------------------------------ | ----------------------------------------------------------------------------------------------------------------------------- |
| `parseProfile(raw)`                                          | Valida o perfil (usuário `^[a-z_][a-z0-9_-]{0,31}$`)                                                                          |
| `buildBaseDisk({ profile, contentRoot, uiAssetsRoot, now })` | Gera o `BaseDiskManifest` e a lista de arquivos estáticos                                                                     |
| `contentPlugin()`                                            | Plugin do Vite: módulos virtuais `virtual:base-disk` e `virtual:profile`; serve `/disk/*` em dev e emite os arquivos no build |

## Disco gerado

```
/etc/hostname, /etc/os-release           (inline)
/home/<user>/Desktop/*.desktop           (inline)
/home/<user>/{Documents,Projects,Pictures/Wallpapers,Games,.config}
/home/<user>/.local/share/Trash/{files,info}
/home/<user>/.face                       (/disk/<hash>-avatar.svg)
/home/<user>/Pictures/Wallpapers/*.svg   (/disk/<hash>-<nome>.svg)
```

Arquivos servidos usam o hash SHA-256 (8 caracteres) no nome, então podem ter cache longo e imutável.

Dependências: `@portfolio/kernel` (apenas tipos), `valibot`, `vite` (tipos do plugin).
