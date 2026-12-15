import type { Viewport } from 'next';
import type { ReactNode } from 'react';
import { Raiz } from '@/ui/Raiz';

export const viewport: Viewport = { themeColor: '#3f7bff' };

export default function RaizEn({ children }: { children: ReactNode }) {
  return (
    <Raiz lang="en" skip="Skip to content">
      {children}
    </Raiz>
  );
}
