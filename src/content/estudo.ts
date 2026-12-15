/** Textos do estudo do DeResenha. Fatos conferidos no repositório e no site em 14/12/2026. */
const pt = {
  lang: 'pt-BR',
  other: { href: '/en/projects/deresenha', lang: 'en', name: 'English' },
  back: { href: '/#projetos', label: 'Voltar aos projetos' },
  intro:
    'Uma caixa de jogos para a turma reunida, num celular só ou com cada pessoa no seu. Sem cadastro.',
  play: 'Jogar agora',
  screens: {
    'deresenha-jogos': 'Lista de jogos, com 33 jogos prontos',
    'deresenha-inicio': 'Início do DeResenha: escolher um jogo ou entrar numa sala',
    'deresenha-sala': 'Entrar numa sala com um código de quatro letras',
  },
  secret: {
    title: 'Cada celular guarda um segredo',
    before:
      'No Infiltrado, todo mundo recebe a mesma palavra, menos uma pessoa. O servidor manda para cada aparelho só o que ele pode ver. Espie um por vez.',
    words: { common: 'Praia', odd: 'Piscina' },
    after: 'Quem recebe a palavra diferente também não sabe que é o infiltrado.',
  },
  decisionsLabel: 'Como funciona por dentro',
  decisions: [
    {
      title: 'O servidor marca o tempo',
      text: 'No Quiz Relâmpago, responder rápido vale mais. O tempo é medido no servidor, e a resposta certa só chega aos celulares depois que a pergunta fecha.',
    },
    {
      title: 'Uma regra, dois lugares',
      text: 'Cada jogo é uma função pura: recebe a partida e uma ação, e devolve o próximo momento. A mesma regra serve ao celular compartilhado e à sala no servidor.',
    },
    {
      title: 'O banco caiu? O jogo continua',
      text: 'As perguntas são editadas num painel e guardadas no banco. Se ele cair, os jogos usam o conteúdo que já vem no aplicativo.',
    },
  ],
  end: {
    text: 'Fiz sozinho, com Next.js, React, TypeScript, Tailwind CSS e PostgreSQL. As regras dos jogos têm testes automáticos.',
    title: 'Chama a turma',
    more: 'Ver outros projetos',
  },
};

export type Estudo = typeof pt;

const en: Estudo = {
  lang: 'en',
  other: { href: '/projetos/deresenha', lang: 'pt-BR', name: 'Português' },
  back: { href: '/en#projetos', label: 'Back to projects' },
  intro:
    'A box of party games for friends in the same room, on one shared phone or with everyone on their own. No sign-up. The app itself is in Portuguese.',
  play: 'Play now',
  screens: {
    'deresenha-jogos': 'Game list in Portuguese, with 33 games ready to play',
    'deresenha-inicio': 'DeResenha home screen: pick a game or join a room',
    'deresenha-sala': 'Joining a room with a four-letter code',
  },
  secret: {
    title: 'Every phone keeps a secret',
    before:
      'In Infiltrado, “the infiltrator”, everyone gets the same word except one person. The server sends each device only what it is allowed to see. Peek at one at a time.',
    words: { common: 'Beach', odd: 'Pool' },
    after: 'Whoever gets the different word doesn’t know they are the infiltrator either.',
  },
  decisionsLabel: 'How it works inside',
  decisions: [
    {
      title: 'The server keeps the time',
      text: 'In the lightning quiz, faster answers score higher. Time is measured on the server, and the right answer only reaches the phones after the question closes.',
    },
    {
      title: 'One rule, two places',
      text: 'Each game is a pure function: it takes the match and an action, and returns the next moment. The same rule runs on a shared phone and in a room on the server.',
    },
    {
      title: 'Database down? Game on',
      text: 'Questions are edited in an admin panel and stored in the database. If it goes down, the games use the content that ships with the app.',
    },
  ],
  end: {
    text: 'I built it on my own with Next.js, React, TypeScript, Tailwind CSS and PostgreSQL. The game rules have automated tests.',
    title: 'Call your friends',
    more: 'See other projects',
  },
};

export const estudo = { pt, en };
