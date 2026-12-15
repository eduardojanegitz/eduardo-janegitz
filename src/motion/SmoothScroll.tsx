'use client';

import { useEffect } from 'react';
import Lenis from 'lenis';
import { prefersReducedMotion } from '@/lib/capability';

let instance: Lenis | null = null;

/** Posiciona a página nova sem animar: na âncora, se houver, ou no topo. */
export function placeScroll(hash: string): void {
  const anchor = hash ? document.getElementById(hash.slice(1)) : null;
  const top = anchor
    ? anchor.getBoundingClientRect().top +
      window.scrollY -
      (parseFloat(getComputedStyle(anchor).scrollMarginTop) || 0)
    : 0;
  if (instance) {
    instance.resize();
    instance.scrollTo(top, { immediate: true, force: true });
  } else {
    window.scrollTo(0, top);
  }
}

/** Leva até uma parte da página, com a mesma rolagem dos links. */
export function glideTo(id: string): void {
  const element = document.getElementById(id);
  if (!element) return;
  if (instance) instance.scrollTo(element);
  else element.scrollIntoView({ behavior: prefersReducedMotion() ? 'auto' : 'smooth' });
}

/** Rolagem suave só com mouse ou trackpad. O toque continua nativo. */
export function SmoothScroll() {
  useEffect(() => {
    const media = matchMedia('(pointer: fine) and (prefers-reduced-motion: no-preference)');
    const apply = () => {
      instance?.destroy();
      instance = media.matches ? new Lenis({ anchors: true, autoRaf: true }) : null;
    };
    apply();
    media.addEventListener('change', apply);
    return () => {
      media.removeEventListener('change', apply);
      instance?.destroy();
      instance = null;
    };
  }, []);
  return null;
}
