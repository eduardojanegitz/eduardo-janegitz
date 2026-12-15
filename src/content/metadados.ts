import type { Metadata } from 'next';
import { site } from './site';

/** A mesma página nos dois idiomas. */
export const paths = {
  home: { pt: '/', en: '/en' },
  deresenha: { pt: '/projetos/deresenha', en: '/en/projects/deresenha' },
} as const;

interface Page {
  lang: 'pt' | 'en';
  page: keyof typeof paths;
  title: string;
  description: string;
}

/** Tudo o que Google, WhatsApp e LinkedIn leem de uma página. */
export function metadados({ lang, page, title, description }: Page): Metadata {
  const { pt, en } = paths[page];
  return {
    metadataBase: new URL(site.url),
    title,
    description,
    alternates: {
      canonical: paths[page][lang],
      languages: { 'pt-BR': pt, en, 'x-default': pt },
    },
    openGraph: {
      type: 'website',
      siteName: site.name,
      title,
      description,
      url: paths[page][lang],
      locale: lang === 'pt' ? 'pt_BR' : 'en_US',
      images: [{ url: '/media/compartilhar.jpg', width: 1200, height: 630, alt: site.name }],
    },
    twitter: { card: 'summary_large_image' },
    robots: { index: site.published, follow: site.published },
  };
}
