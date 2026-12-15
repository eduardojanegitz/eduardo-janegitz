import type { Textos } from './pt';

export interface Project {
  slug: keyof Textos['projects']['items'];
  name: string;
  link: string;
  /** Tela real, feita por scripts/telas-projetos.mjs. `wide` ocupa a largura toda. */
  screen: { width: number; height: number; wide?: boolean };
  /** O fundo é o da tela, para as duas se juntarem sem moldura. */
  colors: { background: string; text: string; accents: readonly string[]; ink: string };
  /** Tem página de estudo. */
  study?: boolean;
}

/** O que não muda com o idioma. Os textos ficam em `pt.ts` e `en.ts`. */
export const projects: readonly Project[] = [
  {
    slug: 'deresenha',
    name: 'DeResenha',
    link: 'https://www.deresenha.app',
    study: true,
    screen: { width: 1700, height: 668, wide: true },
    colors: {
      background: '#F1F4EF',
      text: '#14241E',
      accents: ['#FFC23D', '#FF6F91', '#6EC1FF'],
      ink: '#14241E',
    },
  },
  {
    slug: 'meluno',
    name: 'Meluno',
    link: 'https://www.meluno.com.br',
    screen: { width: 1040, height: 1024 },
    colors: { background: '#112230', text: '#F1F4EF', accents: ['#7BE3AC'], ink: '#112230' },
  },
  {
    slug: 'duossie',
    name: 'Duossie',
    link: 'https://duossie.vercel.app',
    screen: { width: 1152, height: 700 },
    colors: { background: '#0D0E11', text: '#F1F4EF', accents: ['#E8B04A'], ink: '#0D0E11' },
  },
  {
    slug: 'pediste',
    name: 'Pediste',
    link: 'https://pedeai-lp.vercel.app',
    screen: { width: 1140, height: 1060 },
    colors: { background: '#FFF6DD', text: '#14241E', accents: ['#FF5A2E'], ink: '#14241E' },
  },
];

/** Trabalhos menores, mostrados juntos no fim dos projetos. */
export const studies = [
  { slug: 'aerodev', name: 'AeroDev', href: 'https://aerodev.vercel.app' },
  { slug: 'iphone', name: 'iPhone 15 Pro', href: 'https://iphone-eta.vercel.app' },
] as const;
