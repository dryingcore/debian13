# Como editar o conteúdo do portfólio

Todo o conteúdo fica em `packages/content` e é publicado junto com o site, sem painel de administração. No build, cada arquivo é validado. Um campo errado ou faltando derruba o build com uma mensagem que aponta o arquivo e o campo.

Todo texto existe em **pt-BR** e **en**. Os dois idiomas precisam ter as mesmas entradas (mesmos ids de experiência, mesmos projetos e mesmas áreas de habilidade), e um teste confere essa paridade.

## Perfil — `profile.json`

```json
{
  "displayName": "Gabriel Antunes Rocha",
  "username": "gabriel",
  "hostname": "debian",
  "avatar": "assets/avatar.svg",
  "title": { "pt-BR": "Engenheiro de Software | …", "en": "Software Engineer | …" },
  "location": "Tubarão – SC",
  "email": "…",
  "links": { "linkedin": "https://…", "github": "https://…" }
}
```

- `username` define a pasta pessoal (`/home/<username>`) e o prompt do Terminal. Use letras minúsculas, números, `_` ou `-`.
- Para trocar a foto, coloque a imagem em `assets/` e aponte `avatar` para ela. Ela vira `~/.face` e `~/Pictures/avatar.<ext>`.

## Sobre mim — `portfolio/about.{pt,en}.md`

Markdown com um cabeçalho YAML:

```markdown
---
headline: Frase curta exibida em destaque.
---

Texto livre em Markdown (negrito, listas, links).
```

O HTML gerado é sanitizado (DOMPurify). Também são gerados `~/Documents/Sobre mim.md` e `~/Documents/About me.md`.

## Experiência — `portfolio/experience.{pt,en}.yaml`

```yaml
- id: ghzlog # mesmo id nos dois idiomas
  company: GHZLog
  role: Desenvolvedor Full Stack
  start: 2026-01 # AAAA-MM
  end: null # null = atual
  summary: Uma frase.
  highlights:
    - Resultado concreto.
  stack: [PHP, Laravel, Docker]
```

## Habilidades — `portfolio/skills.{pt,en}.yaml`

```yaml
- area: Linguagens
  items: [TypeScript, PHP, Python]
```

## Projetos — `portfolio/projects/<slug>/{pt,en}.md`

Uma pasta por projeto. O nome da pasta é o `slug`, que também vira `~/Projects/<slug>/README.md` (e `README.en.md`).

```markdown
---
title: 'GHZLog'
tagline: 'Uma linha'
period: '2026 – atual'
role: 'CTO · Full Stack'
stack: ['PHP', 'Laravel']
highlights: ['Destaque 1', 'Destaque 2']
featured: true
order: 1 # ordem na lista (menor primeiro)
links:
  demo: null # URL pública ou null
  code: null
---

## Contexto

Texto do projeto em Markdown.
```

**Links pendentes:** enquanto `demo` ou `code` for `null`, o app Projetos esconde o botão correspondente. Os arquivos marcam esses pontos com `# TODO(links)`. Basta trocar `null` pela URL nos dois idiomas.

## Currículo (PDF privado)

O PDF **não é versionado**. Coloque-o em `packages/content/private/Gabriel_Rocha_CV.pdf`. A pasta está no `.gitignore`, mas não no `.dockerignore`, então ela entra nos builds locais e Docker.

- **Com o PDF:** o build cria `~/Documents/Gabriel_Rocha_CV.pdf` e o atalho "Currículo" na área de trabalho, e o botão do "Sobre mim" abre o arquivo no Visualizador de documentos.
- **Sem o PDF** (clone novo, CI): o build passa normalmente, sem atalho, e o Visualizador e o "Sobre mim" mostram "Currículo indisponível".

## Telefone

O número de telefone **nunca** entra no repositório. Um teste procura padrões de telefone em todo o `packages/content` (exceto `private/`) e no disco gerado, e falha se encontrar algum. O contato público é o e-mail, o LinkedIn e o GitHub.

## Atalhos do desktop — `desktop/*.desktop`

Cada arquivo vira um ícone na área de trabalho, no formato freedesktop:

```ini
[Desktop Entry]
Type=Link
Name=Projects
Name[pt_BR]=Projetos
Icon=folder-projects
URL=file://{home}/Projects
```

`{home}` é trocado pela pasta pessoal. O atalho `Curriculum.desktop` só é instalado quando o PDF existe.

## Vendo as mudanças

Rode `make dev` (ou recarregue o servidor de desenvolvimento). Para conferir a validação e a paridade dos idiomas, rode `make test`.
