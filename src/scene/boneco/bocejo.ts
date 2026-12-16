import { smooth } from './ritmo.ts';

/** O bocejo da noite, uma vez por visita. Regras puras. */

/** Segundos sem ninguém mexer em nada até o sono bater. */
export const DROWSY = 9;
/** Quanto dura o bocejo inteiro, em segundos. */
export const YAWN = 3.4;

export interface Bocejo {
  /** A boca aberta. */
  open: number;
  /** Os olhos fechados. */
  shut: number;
  /** A mão na frente da boca. */
  hand: number;
  /** A cabeça para trás. */
  lean: number;
}

/** A boca abre, a mão sobe logo depois, e os olhos são os últimos a voltar. */
export function yawnAt(t: number): Bocejo {
  const arc = (from: number, full: number, hold: number, end: number) =>
    smooth(from, full, t) * (1 - smooth(hold, end, t));
  return {
    open: arc(0.15, 1.1, 1.9, 2.5),
    shut: arc(0.25, 0.8, 2.3, 2.9),
    hand: arc(0.35, 1, 2.2, 3.2),
    lean: arc(0, 1.2, 1.8, 2.9),
  };
}
