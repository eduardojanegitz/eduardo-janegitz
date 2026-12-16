/** Curvas de movimento da cena, sem estado. */

export function smooth(from: number, to: number, value: number): number {
  const t = Math.min(1, Math.max(0, (value - from) / (to - from)));
  return t * t * (3 - 2 * t);
}

/** Aproxima sem depender da taxa de quadros. */
export function approach(current: number, target: number, speed: number, seconds: number): number {
  return target + (current - target) * Math.exp(-speed * seconds);
}

/** Abertura da pálpebra numa piscada, em segundos desde o começo dela. */
export function blinkAt(elapsed: number): number {
  if (elapsed < 0 || elapsed > 0.2) return 1;
  return elapsed < 0.07 ? 1 - elapsed / 0.07 : (elapsed - 0.07) / 0.13;
}

/** O "sim" com a cabeça: duas descidas, a segunda menor. `left` vai de 1 a 0. */
export function nodAt(left: number): number {
  const t = 1 - Math.min(1, Math.max(0, left));
  return ((1 - Math.cos(t * Math.PI * 4)) / 2) * (1 - t * 0.5);
}
