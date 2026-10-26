export const ptBR = {
  common: {
    ok: 'OK',
    cancel: 'Cancelar',
  },
  xdg: {
    Home: 'Pasta pessoal',
    Desktop: 'Área de Trabalho',
    Documents: 'Documentos',
    Projects: 'Projetos',
    Pictures: 'Imagens',
    Games: 'Jogos',
    Trash: 'Lixeira',
  },
  shell: {
    welcome: 'Bem-vindo(a), {name}',
    storageUnavailable: {
      title: 'Armazenamento indisponível',
      body: 'Seu navegador bloqueou o armazenamento local. As alterações não serão salvas.',
    },
  },
  files: {
    itemCount: { one: '{count} item', other: '{count} itens' },
  },
} as const;
