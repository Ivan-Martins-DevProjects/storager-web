export interface TutorialStep {
  target?: string;
  fallbackTarget?: string;
  icon: string;
  title: string;
  description: string;
  modal?: string;
  openSelector?: string;
  closeSelector?: string;
  clickSelector?: string;
}

export interface TutorialDefinition {
  id: string;
  steps: TutorialStep[];
}

export const TUTORIALS: Record<string, TutorialDefinition> = {
  dashboard: {
    id: 'dashboard',
    steps: [
      {
        target: '[data-tour="dashboard-stats"]',
        icon: 'dashboard',
        title: 'Indicadores do dashboard',
        description:
          'Os quatro cartões resumem seu estoque: itens cadastrados, unidades disponíveis, itens sem estoque e processos de contagem em andamento.',
      },
      {
        target: '[data-tour="dashboard-charts"]',
        icon: 'monitoring',
        title: 'Entradas e saídas',
        description:
          'O gráfico de linhas mostra a movimentação mês a mês. O gráfico de rosca compara o total de entradas e saídas no período.',
      },
      {
        target: '[data-tour="dashboard-activity"]',
        icon: 'history',
        title: 'Últimas movimentações',
        description:
          'Aqui aparecem as entradas e saídas mais recentes, com origem (individual ou processo), responsável, data e quantidade.',
      },
      {
        target: '[data-tour="nav-stock"]',
        fallbackTarget: '[data-tour="menu-toggle"]',
        icon: 'inventory_2',
        title: 'Menu Estoque',
        description:
          'No Estoque você cadastra os itens, define categorias e consulta o saldo atual de cada produto.',
      },
      {
        target: '[data-tour="nav-counting"]',
        fallbackTarget: '[data-tour="menu-toggle"]',
        icon: 'fact_check',
        title: 'Menu Contagem',
        description:
          'Em Contagem você registra transações individuais de entrada e saída e conduz processos de contagem completos.',
      },
      {
        target: '[data-tour="nav-history"]',
        fallbackTarget: '[data-tour="menu-toggle"]',
        icon: 'history',
        title: 'Menu Histórico',
        description:
          'O Histórico reúne todas as movimentações já registradas, com filtros por item, categoria, período e responsável.',
      },
      {
        target: '[data-tour="settings"]',
        fallbackTarget: '[data-tour="menu-toggle"]',
        icon: 'settings',
        title: 'Menu Configurações',
        description:
          'Em Configurações você gerencia a empresa, as categorias, os usuários, os grupos de permissões e as notificações.',
      },
    ],
  },
  stock: {
    id: 'stock',
    steps: [
      {
        target: '[data-tour="stock-add"]',
        icon: 'add_box',
        title: 'Adicionar item',
        description:
          'Este botão abre o cadastro do item com nome, descrição, categoria e situação ativa/inativa. A quantidade inicial é definida depois, por uma transação de entrada.',
      },
      {
        target: '[data-tour="stock-filters"]',
        icon: 'filter_alt',
        title: 'Filtrar e ordenar',
        description:
          'Pesquise pelo nome, filtre por categoria e ordene os itens de A a Z ou de Z a A.',
      },
      {
        target: '[data-tour="stock-first-item"]',
        fallbackTarget: '[data-tour="stock-add"]',
        icon: 'inventory_2',
        title: 'Cartão do item',
        description:
          'O número em destaque é a quantidade atual em estoque. Clique no cartão para abrir a ficha completa do item, com indicadores e histórico de movimentações.',
      },
      {
        target: '[data-tour="stock-edit"]',
        fallbackTarget: '[data-tour="stock-add"]',
        icon: 'edit_square',
        title: 'Editar item',
        description:
          'O lápis abre a edição do nome, descrição, categoria e situação do item. Alterações não mexem no histórico de movimentações.',
      },
      {
        target: '[data-tour="stock-delete"]',
        fallbackTarget: '[data-tour="stock-add"]',
        icon: 'delete',
        title: 'Excluir item',
        description:
          'A lixeira exclui o item do estoque, mas preserva todo o histórico de movimentações já registrado. O item deixa de aparecer nas listas e seleções.',
      },
    ],
  },
  'stock-item': {
    id: 'stock-item',
    steps: [
      {
        target: '[data-tour="item-summary"]',
        icon: 'summarize',
        title: 'Indicadores do item',
        description:
          'Em estoque mostra o saldo atual. Movimentações mostra quantos registros existem no período. Última movimentação exibe a data da entrada mais recente.',
      },
      {
        target: '[data-tour="item-sort"]',
        icon: 'sort',
        title: 'Ordenação',
        description:
          'Ordene as movimentações por data ou por quantidade, do maior para o menor ou vice-versa.',
      },
      {
        target: '[data-tour="item-filters"]',
        icon: 'date_range',
        title: 'Filtrar por período',
        description:
          'Escolha a data inicial e final e clique em Filtrar. Use Limpar filtros para voltar a ver todo o histórico.',
      },
      {
        target: '[data-tour="item-movements"]',
        icon: 'receipt_long',
        title: 'Como as movimentações são registradas',
        description:
          'Toda entrada ou saída é registrada pela tela Contagem: em uma transação individual ou em um processo de contagem. Esta ficha do item apenas consulta o histórico e o saldo resultante.',
      },
      {
        target: '[data-tour="item-first-movement"]',
        fallbackTarget: '[data-tour="item-movements"]',
        icon: 'playlist_add',
        title: 'Detalhes de cada movimento',
        description:
          'Cada linha mostra a origem (individual ou processo), o tipo (entrada ou saída), a data, o responsável, a quantidade e o saldo do item após aquele movimento.',
      },
    ],
  },
  counting: {
    id: 'counting',
    steps: [
      {
        target: '[data-tour="counting-stats"]',
        icon: 'query_stats',
        title: 'Indicadores da contagem',
        description:
          'Os cartões mostram quantas inserções individuais existem, quantas unidades foram movimentadas, quantos processos estão em andamento e quantos itens já foram finalizados.',
      },
      {
        target: '[data-tour="counting-tabs"]',
        icon: 'tab',
        title: 'Abas da contagem',
        description:
          'Em “Processos em andamento” você continua contagens abertas. Em “Histórico” ficam as inserções, os itens finalizados e os processos cancelados.',
      },
      {
        target: '[data-tour="counting-active-panel"]',
        icon: 'pending_actions',
        title: 'Processos em andamento',
        description:
          'Cada processo permite ver os itens, continuar a contagem, finalizar, editar, cancelar ou excluir. A finalização efetiva os itens no estoque conforme o tipo de movimentação.',
      },
    ],
  },
  'counting-flow': {
    id: 'counting-flow',
    steps: [
      {
        target: '[data-tour="counting-individual"]',
        icon: 'add_box',
        title: 'Vamos começar pela transação individual',
        description:
          'Este botão abre o formulário de uma entrada ou saída avulsa. No próximo passo ele será aberto para você conhecer cada campo.',
      },
      {
        target: '[data-tour="entry-modal"]',
        modal: 'entry',
        openSelector: '[data-tour="counting-individual"]',
        closeSelector: '[data-tour="entry-cancel"]',
        icon: 'receipt_long',
        title: 'Formulário da transação individual',
        description:
          'Aqui você registra um movimento pontual. Diferente de um processo, a transação individual é aplicada ao estoque imediatamente após a confirmação.',
      },
      {
        target: '[data-tour="entry-item"]',
        modal: 'entry',
        icon: 'inventory_2',
        title: 'Escolha o item e a categoria',
        description:
          'Selecione a categoria e pesquise um item existente. Se digitar um nome que ainda não existe, o sistema oferece criá-lo junto com esta movimentação.',
      },
      {
        target: '[data-tour="entry-quantity"]',
        modal: 'entry',
        icon: 'pin',
        title: 'Quantidade e tipo de movimentação',
        description:
          'Informe quantas unidades serão movimentadas e escolha Entrada para somar ao estoque ou Saída para subtrair.',
      },
      {
        target: '[data-tour="entry-submit"]',
        modal: 'entry',
        icon: 'task_alt',
        title: 'Data e confirmação',
        description:
          'Escolha a data da movimentação e clique em Transação individual. O saldo do item é atualizado na hora e o registro aparece no histórico.',
      },
      {
        target: '[data-tour="counting-process"]',
        icon: 'fact_check',
        title: 'Agora o processo de contagem',
        description:
          'O processo serve para contar vários itens em etapas, sem aplicar cada movimento na hora. Vamos abrir o formulário no próximo passo.',
      },
      {
        target: '[data-tour="process-modal"]',
        modal: 'process',
        openSelector: '[data-tour="counting-process"]',
        closeSelector: '[data-tour="process-cancel"]',
        icon: 'assignment_add',
        title: 'Novo processo de contagem',
        description:
          'O processo agrupa itens contados sob um mesmo nome e período. Só ao finalizar a contagem os movimentos são aplicados ao estoque.',
      },
      {
        target: '[data-tour="process-name"]',
        modal: 'process',
        icon: 'drive_file_rename_outline',
        title: 'Nome e descrição',
        description:
          'Dê um nome claro ao processo, como “Contagem mensal da despensa”, e use a descrição para registrar o objetivo ou a equipe responsável.',
      },
      {
        target: '[data-tour="process-start-date"]',
        modal: 'process',
        icon: 'event',
        title: 'Data de início e tipo padrão',
        description:
          'Informe quando a contagem começa e escolha a movimentação padrão do processo: Entrada ou Saída. Ela pode ser ajustada item a item durante a contagem.',
      },
      {
        target: '[data-tour="process-submit"]',
        modal: 'process',
        icon: 'play_arrow',
        title: 'Criar o processo',
        description:
          'Clique em Criar processo. Ele ficará em andamento e aparecerá na lista da aba “Processos em andamento”, sem alterar o estoque ainda.',
      },
      {
        target: '[data-tour="counting-active-panel"]',
        icon: 'pending_actions',
        title: 'Continuar e finalizar a contagem',
        description:
          'No processo criado, use “Continuar contagem” para adicionar os itens contados. Quando terminar, clique em “Finalizar contagem” para aplicar as entradas ou saídas ao estoque. Também é possível editar, cancelar ou excluir o processo.',
      },
      {
        icon: 'celebration',
        title: 'Fluxo completo',
        description:
          'Você conheceu a transação individual, que muda o estoque na hora, e o processo de contagem, que agrupa itens e só movimenta o estoque ao ser finalizado.',
      },
    ],
  },
  history: {
    id: 'history',
    steps: [
      {
        target: '[data-tour="history-subtabs"]',
        icon: 'history',
        title: 'Três visões do histórico',
        description:
          'Navegue entre inserções individuais, itens de contagens finalizadas e processos cancelados. Cada aba mantém seus próprios filtros.',
      },
      {
        target: '[data-tour="history-entry-filters"]',
        icon: 'filter_alt',
        title: 'Filtros do histórico',
        description:
          'Combine item, categoria, tipo de movimentação, período e responsável. Clique em Filtrar para aplicar ou em Limpar para reiniciar.',
      },
      {
        target: '[data-tour="history-entries-table"]',
        fallbackTarget: '[data-tour="history-panel-entries"]',
        icon: 'table_rows',
        title: 'Tabela de movimentações',
        description:
          'Cada linha mostra o item, a movimentação, a quantidade, a data e o responsável. A paginação aparece quando há mais registros do que cabem na tela.',
      },
      {
        target: '[data-tour="history-finalized-tab"]',
        icon: 'task_alt',
        title: 'Contagens finalizadas',
        description:
          'Esta aba lista os itens de processos já finalizados. É um registro imutável do que entrou ou saiu do estoque.',
      },
      {
        target: '[data-tour="history-cancelled-tab"]',
        icon: 'block',
        title: 'Processos cancelados',
        description:
          'Processos cancelados continuam registrados para consulta, mas não alteram o saldo do estoque.',
      },
      {
        target: '[data-tour="history-lock"]',
        fallbackTarget: '[data-tour="history-subtabs"]',
        icon: 'lock',
        title: 'Somente leitura',
        description:
          'O histórico é somente leitura: ele serve para consulta e auditoria, não para edição ou exclusão de movimentações.',
      },
    ],
  },
  users: {
    id: 'users',
    steps: [
      {
        target: '[data-tour="users-tabs"]',
        icon: 'group',
        title: 'Usuários e permissões',
        description:
          'A página tem duas abas: Usuários, para as contas da organização, e Grupos de permissões, que agrupam recursos e definem o que cada usuário pode fazer.',
      },
      {
        target: '[data-tour="users-search"]',
        icon: 'search',
        title: 'Pesquisar usuários',
        description: 'Encontre rapidamente uma conta pelo nome ou pelo e-mail.',
      },
      {
        target: '[data-tour="users-create"]',
        fallbackTarget: '[data-tour="users-tabs"]',
        icon: 'person_add',
        title: 'Novo usuário',
        description:
          'Cadastre nome, e-mail, senha e situação ativo/inativo. Associe um ou mais grupos de permissões para herdar os acessos necessários.',
      },
      {
        target: '[data-tour="users-first"]',
        fallbackTarget: '[data-tour="users-tabs"]',
        icon: 'badge',
        title: 'Cartão do usuário',
        description:
          'Cada cartão mostra o status, o e-mail e os grupos associados. Use o lápis para editar e a lixeira para excluir. A própria conta não pode ser excluída por aqui.',
      },
      {
        target: '[data-tour="users-groups-tab"]',
        icon: 'shield_person',
        title: 'Grupos de permissões',
        description:
          'Na aba de grupos você cria um conjunto de permissões, como “Gestor de estoque”, marca os recursos e depois vincula o grupo aos usuários.',
      },
    ],
  },
  'user-create': {
    id: 'user-create',
    steps: [
      {
        target: '[data-tour="users-create"]',
        fallbackTarget: '[data-tour="users-tab-users"]',
        clickSelector: '[data-tour="users-tab-users"]',
        icon: 'person_add',
        title: 'Vamos criar um usuário',
        description:
          'O botão “Novo usuário” abre o cadastro. No próximo passo ele será aberto para você conhecer cada campo.',
      },
      {
        target: '[data-tour="user-modal"]',
        modal: 'user',
        openSelector: '[data-tour="users-create"]',
        closeSelector: '[data-tour="user-cancel"]',
        icon: 'badge',
        title: 'Cadastro de usuário',
        description:
          'Aqui você cria a conta que dará acesso à plataforma. O usuário só entra depois de informar e-mail e senha corretos.',
      },
      {
        target: '[data-tour="user-name"]',
        modal: 'user',
        icon: 'drive_file_rename_outline',
        title: 'Nome',
        description: 'Informe o nome completo ou o nome pelo qual a pessoa será identificada.',
      },
      {
        target: '[data-tour="user-email"]',
        modal: 'user',
        icon: 'mail',
        title: 'E-mail',
        description:
          'Use um e-mail válido e único. Ele será o login do usuário e também o endereço usado nas notificações.',
      },
      {
        target: '[data-tour="user-password"]',
        modal: 'user',
        icon: 'password',
        title: 'Senha',
        description:
          'Defina uma senha com pelo menos 8 caracteres. Na edição, deixe o campo vazio para manter a senha atual.',
      },
      {
        target: '[data-tour="user-active"]',
        modal: 'user',
        icon: 'toggle_on',
        title: 'Usuário ativo',
        description:
          'Usuários inativos ficam cadastrados, mas não conseguem entrar na plataforma. Você pode ativar ou desativar depois.',
      },
      {
        target: '[data-tour="user-groups"]',
        modal: 'user',
        icon: 'shield_person',
        title: 'Grupos de permissões',
        description:
          'Marque um ou mais grupos para conceder os recursos necessários. As permissões do grupo são herdadas pelo usuário.',
      },
      {
        target: '[data-tour="user-submit"]',
        modal: 'user',
        icon: 'check',
        title: 'Criar usuário',
        description:
          'Clique em Criar usuário para concluir. A conta aparece na lista e já pode ser editada ou vinculada a outros grupos.',
      },
      {
        icon: 'celebration',
        title: 'Usuário criado',
        description:
          'Você viu como cadastrar um usuário. Lembre-se de vincular os grupos de permissões para que ele tenha os acessos corretos.',
      },
    ],
  },
  'group-create': {
    id: 'group-create',
    steps: [
      {
        target: '[data-tour="users-groups-tab"]',
        clickSelector: '[data-tour="users-groups-tab"]',
        icon: 'shield_person',
        title: 'Abrir Grupos de permissões',
        description:
          'Os grupos ficam em uma aba separada. Vamos abri-la para criar um grupo de permissões.',
      },
      {
        target: '[data-tour="groups-create"]',
        fallbackTarget: '[data-tour="users-groups-tab"]',
        icon: 'group_add',
        title: 'Novo grupo',
        description:
          'Este botão abre o cadastro do grupo. No próximo passo o formulário será exibido com os campos disponíveis.',
      },
      {
        target: '[data-tour="group-modal"]',
        modal: 'group',
        openSelector: '[data-tour="groups-create"]',
        closeSelector: '[data-tour="group-cancel"]',
        icon: 'shield',
        title: 'Grupo de permissões',
        description:
          'Um grupo reúne recursos e pode ser associado a vários usuários. Assim você não precisa configurar permissões pessoa a pessoa.',
      },
      {
        target: '[data-tour="group-name"]',
        modal: 'group',
        icon: 'drive_file_rename_outline',
        title: 'Nome do grupo',
        description:
          'Escolha um nome que represente a função, como “Gestor de estoque”, “Conferente” ou “Administrativo”.',
      },
      {
        target: '[data-tour="group-description"]',
        modal: 'group',
        icon: 'notes',
        title: 'Descrição',
        description:
          'Explique brevemente para que serve o grupo e quais responsabilidades ele cobre.',
      },
      {
        target: '[data-tour="group-active"]',
        modal: 'group',
        icon: 'toggle_on',
        title: 'Grupo ativo',
        description:
          'Grupos inativos não devem ser vinculados a novos usuários. Use o status para controlar a vigência do grupo.',
      },
      {
        target: '[data-tour="group-roles"]',
        modal: 'group',
        icon: 'fact_check',
        title: 'Recursos do grupo',
        description:
          'Marque os recursos que o grupo concede. Eles definem o que os usuários vinculados poderão acessar e fazer.',
      },
      {
        target: '[data-tour="group-submit"]',
        modal: 'group',
        icon: 'check',
        title: 'Criar grupo',
        description:
          'Clique em Criar grupo. Depois, vincule o grupo a um ou mais usuários no cadastro de usuário.',
      },
      {
        icon: 'celebration',
        title: 'Grupo criado',
        description:
          'Você aprendeu a criar um grupo de permissões. O próximo passo é associá-lo aos usuários que devem herdar esses acessos.',
      },
    ],
  },
  categories: {
    id: 'categories',
    steps: [
      {
        target: '[data-tour="categories-create"]',
        icon: 'add',
        title: 'Nova categoria',
        description:
          'Cadastre o nome, a descrição e a situação ativa/inativa. As categorias classificam os itens do estoque e aparecem nas transações e contagens.',
      },
      {
        target: '[data-tour="categories-search"]',
        fallbackTarget: '[data-tour="categories-create"]',
        icon: 'search',
        title: 'Pesquisar categorias',
        description: 'Filtre a lista pelo nome para encontrar rapidamente a categoria desejada.',
      },
      {
        target: '[data-tour="categories-first"]',
        fallbackTarget: '[data-tour="categories-create"]',
        icon: 'label',
        title: 'Cartão da categoria',
        description:
          'Cada item mostra o nome, a descrição e se está ativo. Use o lápis para editar e a lixeira para excluir a categoria.',
      },
    ],
  },
  'category-create': {
    id: 'category-create',
    steps: [
      {
        target: '[data-tour="categories-create"]',
        icon: 'add',
        title: 'Vamos criar uma categoria',
        description:
          'O botão “Nova categoria” abre o cadastro. No próximo passo ele será aberto para você conhecer os campos.',
      },
      {
        target: '[data-tour="create-modal"]',
        modal: 'category',
        openSelector: '[data-tour="categories-create"]',
        closeSelector: '[data-tour="create-modal-cancel"]',
        icon: 'label',
        title: 'Formulário de categoria',
        description:
          'A categoria classifica itens do estoque, transações individuais e processos de contagem. Cadastre uma para cada grupo de produtos.',
      },
      {
        target: '[data-tour="create-modal-name"]',
        modal: 'category',
        icon: 'drive_file_rename_outline',
        title: 'Nome',
        description:
          'Informe um nome curto e claro, como “Alimentos”, “Higiene” ou “Material de escritório”.',
      },
      {
        target: '[data-tour="create-modal-description"]',
        modal: 'category',
        icon: 'notes',
        title: 'Descrição',
        description:
          'Explique o que entra nessa categoria. A descrição ajuda a manter o padrão quando houver muitos itens.',
      },
      {
        target: '[data-tour="create-modal-active"]',
        modal: 'category',
        icon: 'toggle_on',
        title: 'Categoria ativa',
        description:
          'Categorias ativas aparecem nas seleções de itens e contagens. Desative temporariamente quando não quiser usar a categoria.',
      },
      {
        target: '[data-tour="create-modal-submit"]',
        modal: 'category',
        icon: 'check',
        title: 'Criar categoria',
        description:
          'Clique em Criar categoria. Ela aparece na lista e passa a estar disponível nos cadastros de itens e nas contagens.',
      },
      {
        icon: 'celebration',
        title: 'Categoria criada',
        description:
          'Você viu como cadastrar uma categoria. Use o lápis para editar e a lixeira para excluir categorias que não serão mais usadas.',
      },
    ],
  },
  notifications: {
    id: 'notifications',
    steps: [
      {
        target: '[data-tour="notifications-grid"]',
        icon: 'notifications',
        title: 'Tipos de notificação',
        description:
          'Existem quatro avisos: processo de entrada finalizado, processo de saída finalizado, entrada individual e saída individual. Cada um pode ter destinatários diferentes.',
      },
      {
        target: '[data-tour="notifications-first"]',
        fallbackTarget: '[data-tour="notifications-grid"]',
        icon: 'campaign',
        title: 'Destinatários do aviso',
        description:
          'Cada cartão mostra quantos e quais usuários recebem aquele tipo de aviso por e-mail.',
      },
      {
        target: '[data-tour="notifications-picker"]',
        fallbackTarget: '[data-tour="notifications-grid"]',
        icon: 'person_add',
        title: 'Escolher usuários',
        description:
          'Abra o seletor, marque os usuários que devem receber o aviso e confirme. É possível combinar vários destinatários no mesmo tipo.',
      },
      {
        target: '[data-tour="notifications-save"]',
        icon: 'save',
        title: 'Salvar notificações',
        description:
          'As alterações só passam a valer depois de clicar em Salvar notificações. O sistema usa essas escolhas nos próximos avisos de movimentação.',
      },
    ],
  },
};

export function tutorialIdsForUrl(url: string): string[] {
  const path = url.split('?')[0].replace(/\/+$/, '') || '/';

  if (path === '/dashboard' || path === '/') {
    return ['dashboard'];
  }

  if (path.startsWith('/estoque/')) {
    return ['stock-item'];
  }

  if (path === '/estoque') {
    return ['stock'];
  }

  if (path === '/contagem') {
    return ['counting', 'counting-flow'];
  }

  if (path === '/historico') {
    return ['history'];
  }

  if (path === '/configuracoes/usuarios') {
    return ['users', 'group-create', 'user-create'];
  }

  if (path === '/configuracoes/categorias') {
    return ['categories', 'category-create'];
  }

  if (path === '/configuracoes/notificacoes') {
    return ['notifications'];
  }

  return [];
}
