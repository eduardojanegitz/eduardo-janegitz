/** Seis cordas em pé, atravessando o quadro de cima a baixo. */
export const CORDAS = 6;
const DECAY = 1.5;

export interface Toque {
  /** Afastamento inicial em pixels. */
  force: number;
  /** Altura do toque, de 0 a 1. */
  at: number;
  /** Momento do toque, em milissegundos. */
  time: number;
}

export function repouso(index: number, width: number): number {
  return width * (0.09 + index * 0.164);
}

export function forca(toque: Toque, now: number): number {
  return toque.force * Math.exp((-Math.max(0, now - toque.time) / 1000) * DECAY);
}

/** Afastamento lateral na altura u (0 a 1). Começa como um bico no toque e vira uma onda. */
export function desvio(toque: Toque, index: number, u: number, now: number): number {
  const elapsed = Math.max(0, now - toque.time) / 1000;
  const kink = Math.exp(-elapsed * 3);
  const beak = u < toque.at ? u / toque.at : (1 - u) / (1 - toque.at);
  const shape = beak * kink + Math.sin(Math.PI * u) * (1 - kink);
  return forca(toque, now) * Math.cos(elapsed * (54 + index * 8)) * shape;
}

/** Cordas atravessadas num movimento lateral. */
export function atravessadas(from: number, to: number, width: number): number[] {
  return Array.from({ length: CORDAS }, (_, i) => i).filter(
    (i) => (from - repouso(i, width)) * (to - repouso(i, width)) < 0,
  );
}
