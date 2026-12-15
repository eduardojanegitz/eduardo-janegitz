/** O passeio do cursor pelas peças quando a janela vira o site. Regras puras. */
import { smooth } from './ritmo.ts';

const FIRST = 0.42;
const STEP = 0.36;
/** Parte de cada trecho em que o cursor fica parado sobre a peça. */
const REST = 0.22;

/** Segundo em que o cursor toca a peça. A palavra dela salta nesse instante. */
export function tapAt(index: number): number {
  return FIRST + index * STEP;
}

export interface Stride {
  /** Peça para onde o cursor vai. Igual ao total quando o passeio acabou. */
  leg: number;
  /** De 0, na peça anterior, a 1, sobre a próxima. */
  amount: number;
  /** Altura do salto entre as duas. */
  lift: number;
}

export function strideAt(seconds: number, count: number): Stride {
  let leg = 0;
  while (leg < count && seconds >= tapAt(leg)) leg++;
  if (leg === count) return { leg, amount: 1, lift: 0 };
  const start = leg ? tapAt(leg - 1) + STEP * REST : 0;
  const amount = smooth(start, tapAt(leg), seconds);
  return { leg, amount, lift: Math.sin(amount * Math.PI) };
}
