/** Regras puras de como a janela 3D muda de tamanho sem deformar o que é redondo. */

/** Retângulo em fração da janela: centro a partir do meio dela, com y para cima. */
export interface Fraction {
  x: number;
  y: number;
  width: number;
  height: number;
}

/** Os recuos do CSS (cima, direita, baixo, esquerda) viram um retângulo da cena. */
export function fromInset(top: number, right: number, bottom: number, left: number): Fraction {
  return {
    x: (left - right) / 2,
    y: (bottom - top) / 2,
    width: 1 - left - right,
    height: 1 - top - bottom,
  };
}

export function between(from: number, to: number, amount: number): number {
  return from + (to - from) * amount;
}

export function blend(from: Fraction, to: Fraction, amount: number): Fraction {
  return {
    x: between(from.x, to.x, amount),
    y: between(from.y, to.y, amount),
    width: between(from.width, to.width, amount),
    height: between(from.height, to.height, amount),
  };
}

/**
 * Onde fica um ponto da borda num painel de cantos redondos: o canto anda inteiro,
 * e só a parte reta entre dois cantos cresce.
 */
export function edge(side: number, normal: number, length: number, radius: number): number {
  const r = Math.min(radius, length / 2);
  return Math.sign(side) * (length / 2 - r) + normal * r;
}
