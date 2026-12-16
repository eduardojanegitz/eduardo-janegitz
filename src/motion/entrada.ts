/** A chegada na janela: a rolagem para nela o tempo de as palavras aparecerem. Regras puras. */

/** Passou deste ponto da abertura, a rolagem termina a entrada sozinha. */
const CATCH = 0.8;

export interface Rolagem {
  /** Onde a página está e para onde ela já ia, em pixels. */
  at: number;
  target: number;
  delta: number;
  /** Onde a janela começa. */
  start: number;
  /** A janela acabou de chegar e as palavras ainda estão saltando. */
  holding: boolean;
}

/** `livre` rola normalmente, `segura` ignora o gesto e um número leva à janela em tantos segundos. */
export function arrive({
  at,
  target,
  delta,
  start,
  holding,
}: Rolagem): 'livre' | 'segura' | number {
  // Voltar é sempre livre.
  if (delta <= 0) return 'livre';
  if (at >= start - 1) return holding ? 'segura' : 'livre';
  // Já está a caminho da janela.
  if (Math.abs(target - start) < 1) return 'segura';
  if (target + delta < start * CATCH) return 'livre';
  return Math.min(0.8, Math.max(0.35, (0.9 * (start - at)) / start));
}
