/** O passeio do cursor pelas peças quando a janela vira o site. Regras puras. */
import { smooth } from './ritmo.ts';

/** O cursor já espera sobre a primeira peça quando a janela chega. */
const FIRST = 0.08;
const STEP = 0.22;

/** Segundo em que o cursor toca a peça. A palavra dela salta nesse instante. */
export function tapAt(index: number): number {
  return FIRST + index * STEP;
}

/** Segundo em que a última das quatro palavras já pode ser lida. */
export const READABLE = tapAt(3) + 0.2;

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
  const start = leg ? tapAt(leg - 1) : 0;
  const line = Math.max(0, (seconds - start) / (tapAt(leg) - start));
  // Quica de uma peça na outra sem frear em cada uma.
  const amount = (line + smooth(0, 1, line)) / 2;
  return { leg, amount, lift: Math.sin(amount * Math.PI) };
}

/**
 * O cursor espera sobre a primeira peça? Só enquanto a janela está chegando: com ela no
 * lugar, ele segue para o passeio ou volta para o lado do boneco, fora dos textos.
 */
export function awaits(before: number, progress: number, waiting: boolean): boolean {
  if (progress > 0.995 || progress < before) return false;
  return progress > before || waiting;
}
