'use client';

import { useEffect } from 'react';
import Lenis from 'lenis';
import { prefersReducedMotion } from '@/lib/capability';
import { STAY_MS, stride } from '@/scene/boneco/fases';
import { arrive } from './entrada';

let instance: Lenis | null = null;
/** Onde a janela começa, e até quando a rolagem espera nela. */
let start: (() => number) | null = null;
let heldUntil = 0;
/** Onde a escada da trajetória para na tela, se ela parar, e quando o último objeto chegou. */
let stairs: (() => number | null) | null = null;
let arrivedAt = 0;

/** Na escada, a roda anda um degrau por vez. */
export function stepBy(place: (() => number | null) | null): void {
  stairs = place;
}

/** Chegou um objeto novo: ele fica um tempo mínimo em cena. */
export function holdStep(): void {
  arrivedAt = performance.now();
}

/** Faz a rolagem parar na janela em vez de passar direto por ela. */
export function stopAt(place: (() => number) | null): void {
  start = place;
}

/** A janela chegou: a rolagem espera as palavras. */
export function holdScroll(ms: number): void {
  heldUntil = performance.now() + ms;
}

interface Gesture {
  deltaX: number;
  deltaY: number;
  event: Event;
}

/** Encurta o gesto que passaria de um degrau. Devolve falso se não sobrar nada dele. */
function climb(gesture: Gesture): boolean {
  const start = stairs?.();
  if (!instance || start === null || start === undefined || !gesture.deltaY) return true;
  const target = instance.targetScroll;
  const held = performance.now() - arrivedAt < STAY_MS;
  const at = instance.animatedScroll;
  const goal = stride({ at, target, delta: gesture.deltaY, start, held });
  gesture.deltaY = goal - target;
  if (Math.abs(gesture.deltaY) > 0.5) return true;
  if (gesture.event.cancelable) gesture.event.preventDefault();
  return false;
}

function guard(gesture: Gesture) {
  const { deltaX, deltaY, event } = gesture;
  const wheel = event.type === 'wheel' && !(event as WheelEvent).ctrlKey;
  if (!instance || !start || !wheel || Math.abs(deltaX) >= Math.abs(deltaY)) return true;
  const top = start();
  const answer = arrive({
    at: instance.animatedScroll,
    target: instance.targetScroll,
    delta: deltaY,
    start: top,
    holding: performance.now() < heldUntil,
  });
  if (answer === 'livre') return climb(gesture);
  // Fora do Lenis, a roda rolaria a página do jeito nativo.
  if (event.cancelable) event.preventDefault();
  // Pouca freada no fim: a janela já assenta sozinha, e parar devagar a deixaria vazia.
  if (answer !== 'segura')
    instance.scrollTo(top, { duration: answer, easing: (t) => 1 - (1 - t) ** 1.25 });
  return false;
}

/** Posiciona a página nova sem animar: na âncora, se houver, ou no topo. */
export function placeScroll(hash: string): void {
  const anchor = hash ? document.getElementById(hash.slice(1)) : null;
  const top = anchor
    ? anchor.getBoundingClientRect().top +
      window.scrollY -
      (parseFloat(getComputedStyle(anchor).scrollMarginTop) || 0)
    : 0;
  jumpTo(top);
}

/** Vai direto a um ponto da página, sem animar. */
export function jumpTo(top: number): void {
  if (instance) {
    instance.resize();
    instance.scrollTo(top, { immediate: true, force: true });
  } else {
    window.scrollTo({ top, behavior: 'instant' });
  }
}

/** Leva até uma parte da página, com a mesma rolagem dos links. */
export function glideTo(id: string): void {
  const element = document.getElementById(id);
  if (!element) return;
  if (instance) instance.scrollTo(element);
  else element.scrollIntoView({ behavior: prefersReducedMotion() ? 'auto' : 'smooth' });
}

/** Leva ao começo ou ao fim da página. */
export function glideToEdge(edge: 'comeco' | 'fim'): void {
  const top = edge === 'fim' ? document.documentElement.scrollHeight - window.innerHeight : 0;
  if (instance) {
    // A página cresce quando a cena entra, e o Lenis demora um pouco para notar.
    instance.resize();
    instance.scrollTo(top, { duration: 1.4 });
  } else window.scrollTo({ top, behavior: prefersReducedMotion() ? 'auto' : 'smooth' });
}

/** Rolagem suave só com mouse ou trackpad. O toque continua nativo. */
export function SmoothScroll() {
  useEffect(() => {
    const media = matchMedia('(pointer: fine) and (prefers-reduced-motion: no-preference)');
    const apply = () => {
      instance?.destroy();
      instance = media.matches
        ? new Lenis({ anchors: true, autoRaf: true, virtualScroll: guard })
        : null;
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
