interface Solved {
  title: string;
  where: string;
  text: string;
  link?: { href: string; label: string };
}

/**
 * Todos os textos da página inicial em português. `en.ts` segue o mesmo formato.
 *
 * Fontes: respostas de Eduardo em 14/12/2026, currículo enviado por Eduardo, README
 * público do GitHub e páginas públicas dos projetos. Nada entra aqui sem uma delas.
 * A pedido dele, o site não cita os sistemas internos da empresa nem a busca por vagas.
 */
export const pt = {
  lang: 'pt-BR',
  home: '/',
  study: '/projetos/deresenha',
  other: { lang: 'en', home: '/en', short: 'EN', name: 'English' },

  opening: {
    label: 'Abertura',
    role: ['Desenvolvedor full stack', 'em Sorocaba, SP'],
    picture: 'Personagem 3D de Eduardo ao lado de um cursor com rosto e peças de interface',
    build: 'Monte a janela',
    done: 'Interface no ar',
    place: 'Encaixar peça',
    enter: 'Entrar',
    sound: 'Som',
  },

  secret: 'Uma visita abraça Eduardo, dá um beijo na bochecha e vai embora.',

  nav: { label: 'Partes do site', about: 'Sobre', projects: 'Projetos', contact: 'Contato' },
  start: { label: 'Início', hint: ['Cada peça', 'abre uma parte'], life: 'Fora do código' },
  toggle: { label: 'Mostrar', work: 'Trabalho', life: 'Fora dele' },

  about: {
    title: 'Da expedição ao código.',
    intro:
      'Entrei na Vitafor em 2019, como auxiliar de expedição, e conheci a operação por dentro. Em 2022 fui para o suporte de TI e, um ano depois, para o desenvolvimento. Hoje sou desenvolvedor full stack e trabalho perto da área que vende direto para o consumidor.',
    summary: [
      { label: 'Cargo', text: 'Desenvolvedor pleno, na Vitafor' },
      { label: 'Formação', text: 'Análise e Desenvolvimento de Sistemas, Facens, 2023' },
      { label: 'Inglês', text: 'Intermediário: entendo bem, e a conversação está em evolução' },
    ],
    solvedTitle: 'O que eu resolvo',
    solved: [
      {
        title: 'Sistemas internos',
        where: 'Vitafor',
        text: 'Crio ferramentas sob medida para processos que nenhum produto pronto resolve, do levantamento de requisitos à entrega para quem vai usar.',
      },
      {
        title: 'Automação',
        where: 'Vitafor',
        text: 'Tiro tarefas repetidas da mão das pessoas. APIs, filas e integrações entre sistemas fazem parte do meu trabalho.',
      },
      {
        title: 'Lojas no ar',
        where: 'Vitafor',
        text: 'Participei da entrada no ar de projetos de e-commerce. Conheço VTEX, TikTok Shop, IDWorks e Mega, e trabalho junto com a área de negócio.',
      },
      {
        title: 'Produtos do zero',
        where: 'Por conta própria',
        text: 'DeResenha, Meluno, Duossie e Pediste são alguns dos meus, feitos da ideia à publicação. No DeResenha, a turma inteira joga ao mesmo tempo, cada pessoa no seu celular.',
        link: { href: '#projetos', label: 'Ver os projetos' },
      },
      {
        title: 'Conversa',
        where: 'Expedição, suporte e código',
        text: 'Analiso requisitos e faço a ponte entre a equipe interna e empresas parceiras. Já trabalhei na operação e no atendimento, e isso me ensinou a entender o problema antes de programar.',
      },
    ] as Solved[],
    pathTitle: 'Um degrau por vez',
    // `­` é um hífen que só aparece se a palavra não couber no degrau.
    path: [
      {
        year: '2019',
        text: 'Entro na Vitafor como auxiliar de expedição. Aprendo a operação por dentro.',
      },
      { year: '2020', text: 'Começo o técnico em Desenvolvi­mento de Sistemas.' },
      { year: '2021', text: 'Entro na faculdade, na Facens.' },
      { year: '2022', text: 'Passo para a TI da Vitafor, no suporte.' },
      { year: '2023', text: 'Viro desenvol­vedor e termino a faculdade.' },
      { year: 'Hoje', text: 'Full stack na Vitafor. Por conta própria, crio os meus produtos.' },
    ],
    toolsTitle: 'Com o que trabalho',
    tools: [
      { use: 'Telas', names: 'React, Next.js, TypeScript, JavaScript' },
      { use: 'Servidor', names: 'Node.js, NestJS, PHP, Laravel' },
      { use: 'Dados', names: 'PostgreSQL, MySQL, Oracle, Redis' },
      { use: 'E-commerce', names: 'VTEX, TikTok Shop, IDWorks, Mega' },
    ],
    ai: {
      title: 'Programo em dupla com a IA.',
      text: 'Ela acelera a escrita do código. Entender o problema, escolher o caminho e responder pelo resultado continuam comigo.',
      note: 'O cursor que acompanha meu boneco neste site representa essa parceria.',
    },
  },

  guitar: {
    title: ['Toco violão', 'desde 2015.'],
    text: 'Passe pelas cordas que eu toco junto.',
    strum: 'Tocar',
    sound: 'Som',
    video: 'Eduardo tocando violão ao ar livre',
  },
  photos: {
    title: 'Eu, sem o crachá.',
    shuffle: 'Embaralhar',
    hint: 'Pegue uma foto e jogue.',
    keys: 'Mova com as setas.',
    items: {
      moletom: { label: 'Dia de moletom', alt: 'Eduardo sorrindo, de moletom cinza' },
      jogo: { label: 'Dia de jogo', alt: 'Eduardo no estádio com a camisa do Corinthians' },
      vermelho: { label: 'Dia de vermelho', alt: 'Eduardo sorrindo, de camisa polo vermelha' },
      sol: { label: 'Dia de sol', alt: 'Eduardo rindo ao sol' },
    },
  },
  race: {
    title: 'Fórmula 1 e jogos.',
    text: 'Meu melhor tempo é {ms} ms. Ganhe de mim.',
    message: {
      parado: 'Cinco luzes acendem. Quando apagarem, toque.',
      acendendo: 'Espere apagar.',
      valendo: 'Agora!',
      queimou: 'Queimou a largada. Espere as luzes apagarem.',
    },
    button: { parado: 'Largar', acendendo: 'Espere', valendo: 'Já!', queimou: 'De novo' },
    result: {
      chute: 'Isso foi chute.',
      ganhou: 'Você ganhou de mim. Quero revanche.',
      empate: 'Empate. Desempata?',
      quase: 'Quase.',
      meio: 'Meio do pelotão.',
      boxes: 'Largou dos boxes.',
    },
    missing: ['Faltou {ms} ms.', 'Faltaram {ms} ms.'],
    lanes: ['Eu', 'Você'],
    best: 'Seu melhor:',
  },

  projects: {
    study: 'Ver o estudo',
    items: {
      deresenha: {
        text: 'Jogos para a turma reunida, cada um com o seu celular. Fiz sozinho.',
        link: 'Jogar agora',
        alt: 'Três jogos do DeResenha: Jogo da Nota, Cada um no seu celular e Noite de Jogos',
      },
      meluno: {
        text: 'Você anota os gastos da turma, e ele mostra quem deve quanto para quem. Fiz sozinho.',
        link: 'Conhecer',
        alt: 'Grupo de exemplo no Meluno, com o saldo de cada pessoa e os pagamentos para zerar a conta',
      },
      duossie: {
        text: 'Jogo de detetive em dupla. Cada pessoa tem as próprias evidências, e só juntas desvendam o mistério. Fiz sozinho.',
        link: 'Ver a entrada',
        alt: 'Entrada do Duossie: Duas perspectivas. Uma única verdade.',
      },
      pediste: {
        text: 'Cardápio digital por etapas. A turma escolhe, e os pedidos chegam num painel só. Fiz sozinho.',
        link: 'Conhecer',
        alt: 'Demonstração do cardápio: escolha por etapas e resumo do pedido',
      },
    },
    learningTitle: 'Estudos',
    learning: {
      aerodev:
        'Um avião em 3D que voa com a rolagem. Fiz seguindo um vídeo, para aprender 3D na web.',
      iphone: 'Clone da página da Apple, feito para estudo.',
    },
  },

  contact: {
    title: 'Vamos conversar?',
    lines: ['Por onde fica melhor para você?'],
    email: 'E-mail',
  },

  end: {
    label: 'Fim',
    picture: 'Personagem 3D de Eduardo com a janela pronta nas mãos',
    back: 'Voltar ao começo',
  },
};

export type Textos = typeof pt;
