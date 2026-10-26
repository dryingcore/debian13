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
    window: {
      minimize: 'Minimizar',
      maximize: 'Maximizar',
      restore: 'Restaurar',
      close: 'Fechar',
      loading: 'Carregando…',
      crashed: 'O aplicativo {name} travou',
      crashedBody: 'O restante do sistema continua funcionando.',
      crashClose: 'Fechar',
      crashRestart: 'Reiniciar',
    },
    session: {
      login: 'Entrar',
      powerOn: 'Ligar',
      unlockHint: 'Clique ou pressione uma tecla para desbloquear',
      grubAdvanced: 'Opções avançadas para Debian GNU/Linux',
      grubFirmware: 'Configurações de firmware UEFI',
      grubCountdown: 'A entrada destacada será executada automaticamente em {seconds}s.',
      grubHelp: 'Use as teclas ↑ e ↓ para selecionar. Pressione Enter para iniciar.',
    },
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
