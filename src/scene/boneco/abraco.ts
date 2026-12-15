/** O roteiro do easter egg: entra, abraça, beija a bochecha e sai. Regras puras. */
import { smooth } from './ritmo.ts';

/** A palavra que chama a visita. */
export const WORD = 'amor';
/** No celular: segundos com o dedo parado no boneco. */
export const HOLD = 5;
/** Instante em que a boca encosta na bochecha, em segundos. */
export const KISS = 4.9;
export const LENGTH = 9.6;

/** Uma rampa que sobe entre `a` e `b` e desce entre `c` e `d`. */
const between = (a: number, b: number, c: number, d: number, t: number) =>
  smooth(a, b, t) * (1 - smooth(c, d, t));

export interface Moment {
  /** 0 fora da tela, 1 ao lado dele. */
  near: number;
  /** Distância entre os dois e quanto ela fica à frente, na medida do boneco. */
  gap: number;
  front: number;
  /** Passo que ele dá na direção dela. */
  step: number;
  /** Para onde o corpo dela aponta, em radianos: positivo olha para ele. */
  facing: number;
  /** Pulinho de quem anda. */
  hop: number;
  hug: number;
  /** Ela aninhada no rosto dele, antes de subir para o beijo. */
  tuck: number;
  kiss: number;
  /** Olhos fechados de cada um. */
  shut: { her: number; him: number };
  surprise: number;
  blush: number;
  joy: number;
  wave: { her: number; him: number };
}

export function momentAt(t: number): Moment {
  const coming = smooth(0, 1.9, t);
  const going = smooth(7.5, 9.5, t);
  const walking = between(0, 0.3, 1.5, 1.9, t) + between(7.5, 7.8, 9.4, 9.6, t);
  const hug = between(1.5, 2.4, 5.4, 6.2, t);
  const tuck = between(1.5, 2.4, 4.1, KISS, t);
  const kiss = between(4.1, KISS, 5.35, 5.8, t);
  return {
    // Medido nos modelos: mais perto que isto, um rosto entra no outro.
    // Ela recua um pouco enquanto vira o rosto, entre o abraço e o beijo.
    gap: 0.86 - 0.305 * between(1.5, 2.4, 5.35, 5.8, t) + 0.01 * kiss + 0.4 * tuck * kiss,
    front: 0.1 + 0.2 * tuck + 0.07 * kiss,
    step: between(0.9, 2, 7.4, 9, t),
    near: coming - going,
    facing: 1.2 - 0.97 * smooth(5.9, 6.7, t) - 1.5 * smooth(7.2, 7.9, t),
    hop: Math.abs(Math.sin(t * 8)) * walking,
    hug,
    tuck,
    kiss,
    shut: {
      her: Math.max(between(2.1, 2.5, 4, 4.3, t), between(4.55, 4.85, 5.4, 5.7, t)),
      him: between(2.2, 2.6, 4, 4.3, t),
    },
    surprise: Math.max(between(0.35, 0.6, 1, 1.5, t), between(KISS, 5.05, 5.4, 5.9, t)),
    blush: between(KISS, 5.4, 8.6, LENGTH, t),
    joy: between(5.6, 6, 7, 7.6, t),
    wave: { her: between(6.3, 6.7, 7.9, 8.3, t), him: between(7.2, 7.6, 9, 9.4, t) },
  };
}

/**
 * Junta as letras digitadas e diz se a palavra se completou. Maiúsculas valem;
 * teclas sem letra, como Shift, não atrapalham.
 */
export function listen(typed: string, key: string): { typed: string; found: boolean } {
  if (key.length !== 1) return { typed, found: false };
  const next = (typed + key.toLowerCase()).slice(-WORD.length);
  return next === WORD ? { typed: '', found: true } : { typed: next, found: false };
}
