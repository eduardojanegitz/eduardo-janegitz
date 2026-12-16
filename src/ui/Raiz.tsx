import { Mona_Sans } from 'next/font/google';
import type { ReactNode } from 'react';
import { HOUR_SCRIPT } from '@/lib/hora';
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
    // O script da hora marca o <html> antes de o React chegar.
    <html lang={lang} className={texto.variable} suppressHydrationWarning>
      <body>
        <script dangerouslySetInnerHTML={{ __html: HOUR_SCRIPT }} />
        <a className="pular" href="#conteudo">
          {skip}
        </a>
        <SmoothScroll />
        <RouteCurtain>{children}</RouteCurtain>
      </body>
    </html>
  );
}
