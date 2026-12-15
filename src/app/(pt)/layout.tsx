import type { Viewport } from 'next';
import type { ReactNode } from 'react';
import { Raiz } from '@/ui/Raiz';

export const viewport: Viewport = { themeColor: '#3f7bff' };

export default function RaizPt({ children }: { children: ReactNode }) {
  return (
    <Raiz lang="pt-BR" skip="Ir para o conteúdo">
      {children}
    </Raiz>
  );
}
