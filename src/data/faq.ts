export interface FaqItem {
  id: string
  question: string
  /** Parágrafos da resposta, na ordem de leitura */
  paragraphs: string[]
  /** Passo a passo numerado, quando aplicável */
  steps?: string[]
  /** Dicas rápidas em destaque */
  tips?: string[]
}

export interface FaqCategory {
  id: string
  title: string
  emoji: string
  summary: string
  items: FaqItem[]
}

export const FAQ_INTRO = {
  title: 'Central de Ajuda',
  subtitle: 'Perguntas frequentes, orientações e dicas para você viajar com tranquilidade.',
  howToUse: [
    'Use a busca ou os filtros por tema para encontrar o assunto desejado.',
    'Abra cada pergunta para ver a resposta completa, passos e dicas.',
    'Se ainda precisar de atendimento humano, utilize Fale Conosco ou nossos canais oficiais.',
  ],
} as const

export const FAQ_CATEGORIES: FaqCategory[] = [
  {
    id: 'comece-aqui',
    title: 'Primeiros passos',
    emoji: '🧭',
    summary: 'Navegação no portal, pré-cadastro e visão geral dos serviços.',
    items: [
      {
        id: 'o-que-e-voe-mais',
        question: 'O que é a Voe Mais e o que posso fazer no portal?',
        paragraphs: [
          'A Voe Mais é uma plataforma de viagens que reúne busca e reserva de voos, hotéis, locação de veículos, passeios, bares e restaurantes em um único lugar.',
          'Na página inicial você encontra a caixa de busca (#busca), a comparação de planos de assinatura e o formulário de pré-cadastro. Usuários com conta completa acessam o painel para acompanhar milhas, movimentações e dados pessoais.',
        ],
        tips: [
          'Atalho: no rodapé, em Serviços, cada item abre a home já na aba correta da busca.',
          'Use o menu Reservar para ir direto ao formulário de viagens na home.',
        ],
      },
      {
        id: 'pre-cadastro-vs-cadastro',
        question: 'Como crio minha conta no Voe Mais?',
        paragraphs: [
          'O cadastro completo, em Cadastrar, cria sua conta com dados pessoais, endereço, plano e contato de emergência. Somente após o cadastro completo e login você acessa o painel (/dashboard).',
        ],
        steps: [
          'Clique em Cadastrar no topo da página ou use um dos botões de criação de conta na home.',
          'Preencha todos os campos obrigatórios e escolha um plano (Bronze, Prata ou Ouro).',
          'Faça login em Entrar e acesse Painel no menu ou pelo link após autenticação.',
        ],
      },
      {
        id: 'onde-buscar-viagem',
        question: 'Onde busco voos, hotéis e outros serviços?',
        paragraphs: [
          'Você pode buscar na home (seção de busca com âncora #busca) ou na página dedicada Reservas (/reservas).',
          'As abas Voos, Hotéis, Carros, Passeios, Bares e Restaurantes alternam o tipo de serviço; o botão de envio muda conforme a aba selecionada.',
        ],
        tips: [
          'Na home, links do rodapé em Serviços já abrem com ?tipo=flights, ?tipo=hotels etc.',
        ],
      },
      {
        id: 'dispositivos-navegadores',
        question: 'O site funciona em celular e tablet?',
        paragraphs: [
          'Sim. O portal foi pensado para telas de diferentes tamanhos, com menu adaptável e formulários utilizáveis em dispositivos móveis.',
          'Recomendamos manter o navegador atualizado (Chrome, Firefox, Safari ou Edge) para melhor desempenho e segurança.',
        ],
        tips: [
          'Se algo não carregar, limpe o cache do navegador ou teste em uma janela anônima antes de entrar em contato.',
        ],
      },
      {
        id: 'acessibilidade-navegacao',
        question: 'Existe atalho para pular ao conteúdo principal?',
        paragraphs: [
          'Sim. Ao pressionar Tab ao carregar a página, o link "Pular para o conteúdo" leva você direto ao conteúdo principal, útil para leitores de tela e navegação por teclado.',
        ],
      },
    ],
  },
  {
    id: 'conta-acesso',
    title: 'Conta e acesso',
    emoji: '🔐',
    summary: 'Login, senha, painel e atualização de dados.',
    items: [
      {
        id: 'como-entrar',
        question: 'Como faço login na minha conta?',
        paragraphs: [
          'Clique em Entrar no cabeçalho e informe o e-mail e a senha cadastrados. Após autenticação bem-sucedida, você pode acessar o painel em /dashboard.',
        ],
        steps: [
          'Abra Entrar (/login).',
          'Digite e-mail e senha nos campos indicados.',
          'Confirme o envio do formulário.',
          'Se estiver logado, use Painel ou o atalho da área logada.',
        ],
        tips: [
          'Verifique se o Caps Lock está desativado e se o e-mail não contém espaços extras.',
        ],
      },
      {
        id: 'esqueci-senha',
        question: 'Esqueci minha senha. Como recuperar?',
        paragraphs: [
          'Na tela de login, utilize a opção de recuperação de senha quando disponível. Se não visualizar o link ou o e-mail não chegar, entre em contato pelo Fale Conosco informando o e-mail da conta.',
          'Por segurança, nunca compartilhe senhas por telefone ou redes sociais — nossa equipe oficial não solicita sua senha.',
        ],
        tips: [
          'Confira a pasta de spam/lixo eletrônico do e-mail cadastrado.',
          'Use um e-mail que você ainda tenha acesso ativo.',
        ],
      },
      {
        id: 'painel-o-que-ver',
        question: 'O que encontro no painel (dashboard)?',
        paragraphs: [
          'No painel você vê saudação personalizada, status da conta, plano contratado, saldo de milhas, dados pessoais, endereço, contato de emergência e histórico de movimentações (passagens, créditos de milhas etc.).',
          'Os links Editar nos cartões de dados direcionam ao fluxo de cadastro para atualização quando necessário.',
        ],
      },
      {
        id: 'atualizar-dados',
        question: 'Como atualizo CPF, endereço ou telefone?',
        paragraphs: [
          'Estando logado, abra o painel e use Editar nos blocos Dados Pessoais ou Endereço, ou acesse diretamente Cadastrar com sua sessão ativa conforme o fluxo da aplicação.',
          'Mantenha CPF e data de nascimento consistentes com documentos de viagem para evitar problemas em reservas aéreas.',
        ],
        tips: [
          'Atualize o contato de emergência sempre que mudar de telefone ou responsável.',
        ],
      },
      {
        id: 'sair-conta',
        question: 'Como encerro minha sessão com segurança?',
        paragraphs: [
          'No painel, use o botão Sair. Isso encerra a sessão no dispositivo atual. Em computadores compartilhados, sempre saia da conta e feche o navegador após o uso.',
        ],
      },
    ],
  },
  {
    id: 'reservas',
    title: 'Reservas e busca',
    emoji: '✈️',
    summary: 'Voos, datas, passageiros e página de reservas.',
    items: [
      {
        id: 'tipos-viagem-voo',
        question: 'Quais tipos de viagem aérea posso buscar?',
        paragraphs: [
          'Na aba Voos você pode alternar entre ida e volta, somente ida ou múltiplos trechos, conforme os controles exibidos no formulário.',
          'Preencha origem, destino, datas e número de passageiros antes de buscar.',
        ],
        tips: [
          'Datas flexíveis podem ampliar opções de preço — consulte calendário da companhia quando disponível nos resultados.',
        ],
      },
      {
        id: 'sugestao-aeroportos',
        question: 'Como funciona a sugestão de cidades e aeroportos?',
        paragraphs: [
          'Os campos de origem e destino oferecem sugestões enquanto você digita, facilitando a escolha de códigos IATA ou nomes de cidade.',
          'Selecione uma opção da lista para garantir que a busca use o local correto.',
        ],
        steps: [
          'Digite pelo menos algumas letras do aeroporto ou cidade.',
          'Aguarde as sugestões e clique na opção desejada.',
          'Repita para destino e demais campos obrigatórios.',
        ],
      },
      {
        id: 'passageiros',
        question: 'Como defino adultos, crianças e bebês?',
        paragraphs: [
          'O seletor de passageiros permite ajustar quantidades por faixa etária. O total deve refletir quem viajará de fato, pois políticas tarifárias e documentação variam por idade.',
        ],
        tips: [
          'Bebês geralmente viajam no colo ou com assento conforme regras da companhia — confirme na finalização da reserva.',
        ],
      },
      {
        id: 'pagina-reservas',
        question: 'Para que serve a página Reservas em relação à home?',
        paragraphs: [
          'Reservas (/reservas) concentra a experiência de busca sem rolar a landing page. É indicada quando você já sabe o que deseja reservar e quer ir direto ao formulário.',
          'O parâmetro de URL ?tipo= define a aba inicial (flights, hotels, rent, tours, bars, restaurants).',
        ],
      },
      {
        id: 'confirmacao-reserva',
        question: 'Como sei se minha reserva foi confirmada?',
        paragraphs: [
          'Após concluir uma reserva com sucesso, você deve receber confirmação por e-mail e, quando logado, ver a movimentação correspondente no painel com status Confirmado ou em processamento.',
          'Guarde o código ou ID da reserva exibido na confirmação para suporte futuro.',
        ],
        tips: [
          'Se não receber e-mail em até 30 minutos, verifique spam e os dados de contato no cadastro.',
        ],
      },
      {
        id: 'alterar-cancelar',
        question: 'Posso alterar ou cancelar uma reserva pelo portal?',
        paragraphs: [
          'Regras de alteração e cancelamento dependem do tipo de serviço (voo, hotel etc.) e da política tarifária escolhida no momento da compra.',
          'Para orientação específica, entre em Fale Conosco informando ID da movimentação, data e descrição da reserva exibidos no painel.',
        ],
      },
    ],
  },
  {
    id: 'planos-milhas',
    title: 'Planos e milhas',
    emoji: '🥇',
    summary: 'Bronze, Prata, Ouro, benefícios e programa de milhas.',
    items: [
      {
        id: 'planos-disponiveis',
        question: 'Quais planos existem e como escolher?',
        paragraphs: [
          'Oferecemos Bronze (viajante ocasional), Prata (viagens frequentes) e Ouro (experiência completa). Cada plano inclui benefícios cumulativos: o Prata inclui tudo do Bronze, e o Ouro inclui tudo do Prata.',
          'Na home, a seção Planos (#planos) apresenta preços mensais de referência e lista de benefícios por nível.',
        ],
        tips: [
          'Compare suporte (e-mail no Bronze, chat 24h no Prata, concierge no Ouro) antes de decidir.',
        ],
      },
      {
        id: 'trocar-plano',
        question: 'Posso mudar de plano depois do cadastro?',
        paragraphs: [
          'A alteração de plano pode ser solicitada conforme as regras comerciais vigentes. Entre em contato pelo canal Fale Conosco ou e-mail de suporte informando sua matrícula e o plano desejado.',
        ],
      },
      {
        id: 'milhas-acumulo',
        question: 'Como funcionam as milhas no painel?',
        paragraphs: [
          'O painel exibe saldo atual e movimentações de crédito ou débito de milhas (bônus promocionais, resgates em passagens etc.).',
          'Planos superiores podem oferecer acúmulo acelerado (por exemplo, milhas em dobro no Prata), conforme descrito na página de planos.',
        ],
      },
      {
        id: 'resgatar-milhas',
        question: 'Como uso milhas para pagar ou abater viagens?',
        paragraphs: [
          'Durante a busca e checkout elegível, opções de pagamento com milhas ou combinação milhas + dinheiro podem aparecer conforme campanhas e disponibilidade.',
          'O saldo exibido no painel é referência; confirme sempre o valor necessário na etapa final antes de confirmar.',
        ],
        tips: [
          'Milhas promocionais podem ter validade — acompanhe comunicações por e-mail.',
        ],
      },
      {
        id: 'beneficios-ouro',
        question: 'O que inclui o plano Ouro além dos demais?',
        paragraphs: [
          'Entre os destaques estão descontos em voos internacionais, acesso a salas VIP, concierge dedicado e seguro viagem incluso, além de todos os benefícios Bronze e Prata.',
        ],
      },
      {
        id: 'suporte-por-plano',
        question: 'O atendimento muda conforme meu plano?',
        paragraphs: [
          'Bronze: suporte por e-mail no horário comercial estendido da central. Prata: chat 24 horas. Ouro e perfis premium: suporte prioritário 24h conforme nota em Fale Conosco.',
          'Telefone 0800 e formulário de contato estão disponíveis para todos os usuários; prioridade de fila pode variar por plano.',
        ],
      },
    ],
  },
  {
    id: 'pagamentos',
    title: 'Pagamentos e painel financeiro',
    emoji: '💳',
    summary: 'Cobranças, histórico e entendimento das movimentações.',
    items: [
      {
        id: 'formas-pagamento',
        question: 'Quais formas de pagamento são aceitas?',
        paragraphs: [
          'Na finalização de reservas e assinaturas, as opções exibidas no checkout refletem os meios habilitados no momento (cartão de crédito, débito e outras formas quando disponíveis).',
          'Use apenas telas oficiais do domínio voemais.com.br e nunca envie dados de cartão por e-mail ou mensagem.',
        ],
      },
      {
        id: 'ler-historico',
        question: 'Como interpretar o histórico de movimentações?',
        paragraphs: [
          'Cada linha mostra ID, data, descrição, tipo (crédito ou débito), valor e status. Passagens aparecem em reais; bonificações de milhas em quantidade de milhas.',
          'Status Confirmado indica operação concluída; Processado pode indicar etapa intermediária (por exemplo, crédito de milhas em processamento).',
        ],
      },
      {
        id: 'cobranca-duplicada',
        question: 'Fui cobrado duas vezes. O que fazer?',
        paragraphs: [
          'Anote data, valor e últimos quatro dígitos do cartão (se aplicável) e o ID da movimentação no painel. Envie esses dados pelo Fale Conosco para análise em até 5 dias úteis, conforme política do emissor e do serviço contratado.',
        ],
        steps: [
          'Confira se uma das entradas não é apenas pré-autorização pendente no cartão.',
          'Reúna comprovantes e print do painel.',
          'Abra solicitação em /contato com assunto "Cobrança duplicada".',
        ],
      },
      {
        id: 'nota-fiscal',
        question: 'Como solicito nota fiscal ou comprovante?',
        paragraphs: [
          'Solicite pelo e-mail de contato ou formulário Fale Conosco informando CPF/CNPJ, razão social (se PJ), ID da reserva e data da transação.',
        ],
      },
      {
        id: 'assinatura-mensal',
        question: 'A assinatura do plano é mensal? Posso cancelar?',
        paragraphs: [
          'Os valores na seção Planos são apresentados como referência mensal. Condições de fidelidade, cancelamento e reembolso seguem os Termos de Uso e comunicações no momento da contratação.',
          'Para cancelar assinatura, utilize os canais oficiais de suporte com sua matrícula em mãos.',
        ],
      },
    ],
  },
  {
    id: 'privacidade-suporte',
    title: 'Privacidade, termos e suporte',
    emoji: '🛡️',
    summary: 'LGPD, cookies, canais de ajuda e boas práticas.',
    items: [
      {
        id: 'lgpd-dados',
        question: 'Como a Voe Mais trata meus dados pessoais?',
        paragraphs: [
          'Tratamos dados para criar conta, processar reservas, prestar suporte, cumprir obrigações legais e melhorar segurança e experiência, conforme descrito na Política de Privacidade e documento LGPD no rodapé do site.',
          'Você pode gerenciar preferências de cookies pelo banner de consentimento e consultar políticas legais a qualquer momento.',
        ],
        tips: [
          'Só forneça CPF e documentos em páginas HTTPS do domínio oficial.',
        ],
      },
      {
        id: 'cookies-banner',
        question: 'Para que serve o aviso de cookies?',
        paragraphs: [
          'Cookies necessários garantem login e funcionamento básico. Preferências lembram suas escolhas. Cookies analíticos, quando aceitos, ajudam a entender o uso do site para melhorias — você pode recusar categorias não essenciais no banner.',
        ],
      },
      {
        id: 'canais-suporte',
        question: 'Quais são os canais oficiais de suporte?',
        paragraphs: [
          'E-mail: contato@voemais.com.br | Telefone: 0800 123 4567 | Horário geral: Segunda a sexta, 8h às 20h.',
          'Página Fale Conosco (/contato) com formulário para assuntos detalhados. Central de Ajuda (/ajuda) para dúvidas frequentes antes de abrir chamado.',
        ],
      },
      {
        id: 'tempo-resposta',
        question: 'Em quanto tempo recebo retorno do formulário?',
        paragraphs: [
          'Buscamos responder solicitações em até 2 dias úteis. Assuntos urgentes de viagem em andamento (check-in iminente, cancelamento no mesmo dia) devem mencionar "URGENTE" no assunto e incluir telefone com WhatsApp se possível.',
        ],
      },
      {
        id: 'golpes-phishing',
        question: 'Como identificar comunicações falsas?',
        paragraphs: [
          'A Voe Mais não pede senha, código de cartão ou PIX por mensagem instantânea. Links oficiais usam o domínio voemais.com.br. Desconfie de promoções milagrosas em perfis não verificados.',
        ],
        tips: [
          'Em dúvida, acesse o site digitando o endereço manualmente em vez de clicar em links recebidos.',
        ],
      },
    ],
  },
]

/** Todas as perguntas achatadas (útil para busca) */
export function getAllFaqItems(): { category: FaqCategory; item: FaqItem }[] {
  return FAQ_CATEGORIES.flatMap((category) =>
    category.items.map((item) => ({ category, item })),
  )
}