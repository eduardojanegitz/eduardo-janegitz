/** Regras do jogo da largada: cinco luzes acendem e o tempo conta quando elas apagam. */
export const LUZES = 5;
export const ENTRE_LUZES = 700;

/** Espera com todas acesas. Varia, para ninguém decorar. */
export function espera(random: number): number {
  return 900 + random * 2100;
}

/** O melhor tempo de Eduardo, medido por ele no computador em 17/12/2026. */
export const RECORDE = 199;

export type Resultado = 'chute' | 'ganhou' | 'empate' | 'quase' | 'meio' | 'boxes';

export function classifica(milliseconds: number): Resultado {
  // Ninguém reage antes disso: a pessoa adivinhou, e não vale como vitória.
  if (milliseconds < 100) return 'chute';
  if (milliseconds < RECORDE) return 'ganhou';
  if (milliseconds === RECORDE) return 'empate';
  if (milliseconds < 280) return 'quase';
  if (milliseconds < 400) return 'meio';
  return 'boxes';
}

/** Até onde a faixa corre, em porcentagem da pista. Quem reage antes vai mais longe. */
export function distancia(milliseconds: number): number {
  return Math.min(98, Math.max(20, 64 + (RECORDE - milliseconds) * 0.4));
}
