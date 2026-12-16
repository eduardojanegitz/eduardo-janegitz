'use client';

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useRef,
  type ComponentProps,
  type ReactNode,
} from 'react';
import Link from 'next/link';
import { usePathname, useRouter } from 'next/navigation';
import { prefersReducedMotion } from '@/lib/capability';
import { placeScroll } from './SmoothScroll';
import { Peca, TURMA } from '@/ui/Peca';
import { duration, ease } from './tokens';
import { land, leap } from './turma';
import styles from './RouteCurtain.module.css';

const SLATS = 22;

/** Move as lâminas em cascata. `finished` da última avisa o fim. */
function sweep(slats: Element[], from: number, to: number, delay = 0): Promise<Animation> {
  const moves = slats.map((slat, i) =>
    slat.animate(
      { transform: [`scaleX(${from})`, `scaleX(${to})`] },
      {
        duration: duration.cortina * 1000,
        delay: (delay + (duration.cortinaCascata * i) / (slats.length - 1)) * 1000,
        easing: ease.girar,
        fill: 'both',
      },
    ),
  );
  return moves[moves.length - 1]!.finished;
}

const NavigateContext = createContext<(href: string, from?: Element) => void>(() => {});

/** Troca de página em lâminas: elas fecham, a rota muda por trás, elas abrem. */
export function RouteCurtain({ children }: { children: ReactNode }) {
  const router = useRouter();
  const pathname = usePathname();
  const curtain = useRef<HTMLDivElement>(null);
  const troupe = useRef<HTMLDivElement>(null);
  /** O que está cobrindo a tela: as lâminas ou a turma do DeResenha. */
  const covering = useRef<'laminas' | 'turma' | null>(null);
  const pending = useRef(false);

  const go = useCallback(
    (href: string, from?: Element) => {
      const element = curtain.current;
      if (covering.current) return;
      if (!element || prefersReducedMotion()) {
        pending.current = true;
        router.push(href, { scroll: false });
        return;
      }
      pending.current = true;
      const open = () => router.push(href, { scroll: false });
      if (from && troupe.current) {
        covering.current = 'turma';
        void leap(troupe.current, from).then(open);
        return;
      }
      covering.current = 'laminas';
      element.style.visibility = 'visible';
      void sweep([...element.children], 0, 1).then(open);
    },
    [router],
  );

  useEffect(() => {
    if (!pending.current) return;
    pending.current = false;
    // Um quadro de espera: a página nova precisa ter a altura final antes de posicionar.
    setTimeout(() => placeScroll(window.location.hash), 50);
    if (covering.current === 'turma') {
      // Espera a rolagem ir para o topo: é de lá que se mede onde cada um pousa.
      setTimeout(() => void land(troupe.current).then(() => (covering.current = null)), 80);
      return;
    }
    const element = curtain.current;
    if (!covering.current || !element) return;
    void sweep([...element.children], 1, 0, 0.08).then(() => {
      element.style.visibility = '';
      // As animações terminadas saem, e as lâminas voltam ao estado do CSS.
      for (const move of element.getAnimations({ subtree: true })) move.cancel();
      covering.current = null;
    });
  }, [pathname]);

  return (
    <NavigateContext value={go}>
      {children}
      <div ref={curtain} className={styles.cortina} aria-hidden="true">
        {Array.from({ length: SLATS }, (_, i) => (
          <span key={i} className={styles.lamina} />
        ))}
      </div>
      <div ref={troupe} className={styles.turma} aria-hidden="true">
        <div />
        {TURMA.map(([name], i) => (
          <span key={name} data-ri>
            <Peca index={i} />
          </span>
        ))}
      </div>
    </NavigateContext>
  );
}

type CurtainLinkProps = Omit<ComponentProps<typeof Link>, 'href' | 'onNavigate'> & {
  href: string;
  /** Quem leva a página é a turma do DeResenha. */
  gang?: boolean;
};

/** Link real: abre em nova aba, funciona sem JavaScript e ganha a cortina quando possível. */
export function CurtainLink({ href, gang, ...props }: CurtainLinkProps) {
  const go = useContext(NavigateContext);
  const link = useRef<HTMLAnchorElement>(null);
  return (
    <Link
      {...props}
      ref={link}
      href={href}
      onNavigate={(event) => {
        event.preventDefault();
        go(href, gang ? link.current! : undefined);
      }}
    />
  );
}
