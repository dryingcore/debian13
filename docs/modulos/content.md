# Módulo `@portfolio/content`

Conteúdo do portfólio versionado no repositório e o gerador do **disco base** (camada somente leitura do VFS).

## Arquivos

| Caminho             | O que é                                                       |
| ------------------- | ------------------------------------------------------------- |
| `profile.json`      | Nome exibido, usuário (`/home/<username>`), hostname e avatar |
| `assets/avatar.svg` | Foto/avatar (vira `~/.face`, como no Debian)                  |
| `desktop/*.desktop` | Atalhos do desktop; `{home}` é trocado pela pasta pessoal     |
| `portfolio/`        | Sobre mim, experiência, habilidades e projetos (pt e en)      |
| `private/`          | Currículo em PDF (ignorado pelo git; opcional)                |

## API

| Export                                                       | Descrição                                                                                                                                          |
| ------------------------------------------------------------ | -------------------------------------------------------------------------------------------------------------------------------------------------- |
| `parseProfile(raw)`                                          | Valida o perfil (usuário `^[a-z_][a-z0-9_-]{0,31}$`)                                                                                               |
| `buildBaseDisk({ profile, contentRoot, uiAssetsRoot, now })` | Gera o `BaseDiskManifest` e a lista de arquivos estáticos                                                                                          |
| `loadPortfolio(root)`                                        | Lê e valida `portfolio/` (valibot), confere a paridade pt/en e recusa telefones; lança `ContentError` com arquivo e campo                          |
| `renderMarkdown(md)`                                         | Markdown → HTML sanitizado (marked + DOMPurify/jsdom no build)                                                                                     |
| `PHONE_PATTERN`                                              | Regex usada pelos testes que garantem que nenhum telefone é publicado                                                                              |
| `contentPlugin()`                                            | Plugin do Vite: módulos virtuais `virtual:base-disk`, `virtual:profile` e `virtual:portfolio`; serve `/disk/*` em dev e emite os arquivos no build |

## Disco gerado

```
/etc/hostname, /etc/os-release           (inline)
/home/<user>/Desktop/*.desktop           (inline)
/home/<user>/{Documents,Projects,Pictures/Wallpapers,Games,.config}
/home/<user>/.local/share/Trash/{files,info}
/home/<user>/.face                       (/disk/<hash>-avatar.svg)
/home/<user>/Pictures/Wallpapers/*.svg   (/disk/<hash>-<nome>.svg)
/home/<user>/Pictures/avatar.<ext>
/home/<user>/Documents/Sobre mim.md, About me.md   (inline, gerados do portfólio)
/home/<user>/Projects/<slug>/README.md, README.en.md
/home/<user>/Documents/Gabriel_Rocha_CV.pdf   (só se private/ tiver o PDF)
/home/<user>/Desktop/Curriculum.desktop       (idem)
```

O PDF do currículo fica em `packages/content/private/` (ignorado pelo git): ele entra no build local/Docker, mas nunca no repositório.

Arquivos servidos usam o hash SHA-256 (8 caracteres) no nome, então podem ter cache longo e imutável.

Dependências: `@portfolio/kernel` (apenas tipos), `valibot`, `yaml`, `marked`, `dompurify` + `jsdom` (só no build), `vite` (tipos do plugin).

Como editar o conteúdo: [guia de conteúdo](../conteudo/README.md).
