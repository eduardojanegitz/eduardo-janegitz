/** Regras do jogo da largada: cinco luzes acendem e o tempo conta quando elas apagam. */
export const LUZES = 5;
export const ENTRE_LUZES = 700;

/** Espera com todas acesas. Varia, para ninguém decorar. */
export function espera(random: number): number {
  return 900 + random * 2100;
}

export function classifica(milliseconds: number): 'chute' | 'pole' | 'frente' | 'meio' | 'boxes' {
  // Ninguém reage antes disso: a pessoa adivinhou.
  if (milliseconds < 100) return 'chute';
  if (milliseconds < 200) return 'pole';
  if (milliseconds < 280) return 'frente';
  if (milliseconds < 400) return 'meio';
  return 'boxes';
}
