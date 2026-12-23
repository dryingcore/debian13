# Como editar o conteúdo do portfólio

Todo o conteúdo fica em `packages/content` e é publicado junto com o site (não há painel de administração).

## Perfil

Edite `packages/content/profile.json`:

```json
{
  "displayName": "Seu Nome",
  "username": "seunome",
  "hostname": "debian",
  "avatar": "assets/avatar.svg"
}
```

- `username` define a pasta pessoal (`/home/seunome`) e aparece no Terminal. Use letras minúsculas, números, `_` ou `-`.
- Para trocar a foto, coloque a imagem em `packages/content/assets/` e aponte `avatar` para ela.

## Atalhos do desktop

Cada arquivo em `packages/content/desktop/` vira um ícone na área de trabalho. Formato freedesktop:

```ini
[Desktop Entry]
Type=Link
Name=Projects
Name[pt_BR]=Projetos
Icon=folder-projects
URL=file://{home}/Projects
```

Depois de editar, rode `make dev` (ou recarregue o servidor de desenvolvimento) para ver as mudanças.

Perfil completo, projetos e currículo chegam no subprojeto 2.
