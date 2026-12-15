import { Mona_Sans } from 'next/font/google';
import type { ReactNode } from 'react';
import { RouteCurtain } from '@/motion/RouteCurtain';
import { SmoothScroll } from '@/motion/SmoothScroll';
import '@/styles/global.css';

const texto = Mona_Sans({ subsets: ['latin'], axes: ['wdth'], variable: '--font-texto' });

interface Props {
  lang: string;
  /** Atalho de teclado que pula a abertura. */
  skip: string;
  children: ReactNode;
}

/** O documento inteiro, igual nos dois idiomas. */
export function Raiz({ lang, skip, children }: Props) {
  return (
    <html lang={lang} className={texto.variable}>
      <body>
        <a className="pular" href="#conteudo">
          {skip}
        </a>
        <SmoothScroll />
        <RouteCurtain>{children}</RouteCurtain>
      </body>
    </html>
  );
}
