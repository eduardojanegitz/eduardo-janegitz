/** Os objetos de "Fora dele": qual acompanha cada quadro e como cada um se mexe. Regras puras. */

/** Os mesmos nomes de `data-fora` na página. */
export type Hobby = 'violao' | 'fotos' | 'largada';
export const HOBBIES: Hobby[] = ['violao', 'fotos', 'largada'];

/** O quadro que passa pela linha de leitura, ou nenhum. */
export function hobbyAt(frames: { top: number; bottom: number }[], line: number): Hobby | null {
  return HOBBIES[frames.findIndex(({ top, bottom }) => top <= line && bottom > line)] ?? null;
}

/** Quanto dura o volante virando, em segundos. */
export const STEER = 1.9;
/** Duas curvas para cada lado, cada vez menores. Em radianos, começa e termina reto. */
export function steer(t: number): number {
  if (t <= 0 || t >= STEER) return 0;
  return Math.sin((t / STEER) * Math.PI * 4) * 0.42 * (1 - t / STEER);
}

/** Quanto dura o clarão da câmera, em segundos. */
export const FLASH = 0.45;
/** O clarão: abre de uma vez e some devagar. */
export function flash(t: number): number {
  if (t <= 0 || t >= FLASH) return 0;
  const p = t / FLASH;
  return p < 0.15 ? p / 0.15 : (1 - (p - 0.15) / 0.85) ** 2;
}

/** A batida nas cordas: a mão atravessa para o outro lado e, sem mais toques, volta ao meio. */
export const STRUM = { reach: 0.05, again: 0.09, rest: 0.45 };
