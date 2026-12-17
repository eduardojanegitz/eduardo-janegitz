import type { Textos } from './pt';

/** Versão em inglês de `pt.ts`: os mesmos fatos, escritos para soar natural. */
export const en: Textos = {
  lang: 'en',
  home: '/en',
  study: '/en/projects/deresenha',
  other: { lang: 'pt-BR', home: '/', short: 'PT', name: 'Português' },

  opening: {
    label: 'Opening',
    role: ['Full-stack developer', 'in Sorocaba, Brazil'],
    picture: '3D character of Eduardo next to a cursor with a face and loose interface pieces',
    build: 'Build the window',
    done: 'Interface is live',
    place: 'Place a piece',
    enter: 'Come in',
    sound: 'Sound',
  },

  secret: 'A visitor hugs Eduardo, gives a kiss on the cheek and leaves.',

  nav: { label: 'Site sections', about: 'About', projects: 'Projects', contact: 'Contact' },
  start: { label: 'Start', hint: ['Each piece', 'opens a section'], life: 'Beyond code' },
  toggle: { label: 'Show', work: 'Work', life: 'Life' },

  about: {
    title: 'From shipping boxes to shipping code.',
    intro:
      'I joined Vitafor in 2019 as a shipping assistant and learned the operation from the inside. In 2022 I moved to IT support and, a year later, to development. Today I am a full-stack developer working close to the team that sells directly to consumers.',
    summary: [
      { label: 'Role', text: 'Mid-level developer at Vitafor' },
      { label: 'Degree', text: 'Systems Analysis and Development, Facens, 2023' },
      {
        label: 'English',
        text: 'Intermediate: I understand it well, and my speaking is improving',
      },
    ],
    solvedTitle: 'What I solve',
    solved: [
      {
        title: 'Internal tools',
        where: 'Vitafor',
        text: 'I build custom tools for processes that no off-the-shelf product covers, from gathering requirements to handing them over to the people who use them.',
      },
      {
        title: 'Automation',
        where: 'Vitafor',
        text: 'I take repetitive tasks off people’s hands. APIs, queues and system integrations are part of my job.',
      },
      {
        title: 'Store launches',
        where: 'Vitafor',
        text: 'I have taken part in e-commerce launches. I know VTEX, TikTok Shop, IDWorks and Mega, and I work side by side with the business team.',
      },
      {
        title: 'New products',
        where: 'On my own',
        text: 'DeResenha, Meluno, Duossie and Pediste are some of mine, built from idea to launch. In DeResenha, the whole group plays at the same time, each person on their own phone.',
        link: { href: '#projetos', label: 'See the projects' },
      },
      {
        title: 'Listening',
        where: 'Shipping, support and code',
        text: 'I analyze requirements and connect the in-house team with partner companies. I have worked in operations and in support, and that taught me to understand the problem before writing code.',
      },
    ],
    pathTitle: 'One step at a time',
    path: [
      {
        year: '2019',
        text: 'I join Vitafor as a shipping assistant and learn the operation from the inside.',
      },
      { year: '2020', text: 'I start a technical course in Systems Develop­ment.' },
      { year: '2021', text: 'I start college at Facens.' },
      { year: '2022', text: 'I move to IT support at Vitafor.' },
      { year: '2023', text: 'I become a developer and finish college.' },
      { year: 'Now', text: 'Full stack at Vitafor. On my own, I build my products.' },
    ],
    toolsTitle: 'What I work with',
    tools: [
      { use: 'Front end', names: 'React, Next.js, TypeScript, JavaScript' },
      { use: 'Back end', names: 'Node.js, NestJS, PHP, Laravel' },
      { use: 'Data', names: 'PostgreSQL, MySQL, Oracle, Redis' },
      { use: 'E-commerce', names: 'VTEX, TikTok Shop, IDWorks, Mega' },
    ],
    ai: {
      title: 'I pair program with AI.',
      text: 'It speeds up writing code. Understanding the problem, choosing the path and answering for the result are still on me.',
      note: 'The cursor that follows my character around this site stands for that partnership.',
    },
  },

  guitar: {
    title: ['Playing guitar', 'since 2015.'],
    text: 'Brush the strings and I’ll play along.',
    strum: 'Strum',
    sound: 'Sound',
    video: 'Eduardo playing the guitar outdoors',
  },
  photos: {
    title: 'Me, off the clock.',
    shuffle: 'Shuffle',
    hint: 'Grab a photo and toss it.',
    keys: 'Move it with the arrow keys.',
    items: {
      moletom: { label: 'Hoodie day', alt: 'Eduardo smiling in a gray hoodie' },
      jogo: { label: 'Game day', alt: 'Eduardo at the stadium in a Corinthians jersey' },
      vermelho: { label: 'Red day', alt: 'Eduardo smiling in a red polo shirt' },
      sol: { label: 'Sunny day', alt: 'Eduardo laughing in the sun' },
    },
  },
  race: {
    title: 'Formula 1 and games.',
    text: 'My best time is {ms} ms. Beat me.',
    message: {
      parado: 'Five lights come on. When they go out, tap.',
      acendendo: 'Wait for lights out.',
      valendo: 'Now!',
      queimou: 'Jump start. Wait for the lights to go out.',
    },
    button: { parado: 'Start', acendendo: 'Wait', valendo: 'Go!', queimou: 'Try again' },
    result: {
      chute: 'That was a guess.',
      ganhou: 'You beat me. I want a rematch.',
      empate: 'A tie. Tiebreaker?',
      quase: 'So close.',
      meio: 'Midfield.',
      boxes: 'Pit lane start.',
    },
    missing: ['{ms} ms behind me.', '{ms} ms behind me.'],
    lanes: ['Me', 'You'],
    best: 'Your best:',
  },

  projects: {
    study: 'See the case study',
    items: {
      deresenha: {
        text: 'Party games for friends in the same room, each on their own phone. Built on my own.',
        link: 'Play now',
        alt: 'Three games from DeResenha, shown on its website in Portuguese',
      },
      meluno: {
        text: 'You log the group’s expenses, and it shows who owes how much to whom. Built on my own.',
        link: 'Take a look',
        alt: 'Sample group in Meluno, with each person’s balance and the payments that settle everything',
      },
      duossie: {
        text: 'A detective game for two. Each person holds different evidence, and only together can they solve the mystery. Built on my own.',
        link: 'See the front page',
        alt: 'Duossie’s front page, which says in Portuguese: two perspectives, a single truth',
      },
      pediste: {
        text: 'A step-by-step digital menu. The group picks, and the orders arrive on a single board. Built on my own.',
        link: 'Take a look',
        alt: 'Menu demo: choosing step by step and the order summary',
      },
    },
    learningTitle: 'Studies',
    learning: {
      aerodev: 'A 3D plane that flies as you scroll. I followed a video to learn 3D on the web.',
      iphone: 'A clone of Apple’s page, made for practice.',
    },
  },

  contact: {
    title: 'Shall we talk?',
    lines: ['Where would you like to reach me?'],
    email: 'Email',
  },

  end: {
    label: 'The end',
    picture: 'Eduardo’s 3D character holding the finished window',
    back: 'Back to the start',
  },
};
