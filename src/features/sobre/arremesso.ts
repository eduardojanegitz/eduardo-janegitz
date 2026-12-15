/** Foto solta na mesa. Posição em pixels a partir do lugar dela, ângulo em graus. */
export interface Solta {
  x: number;
  y: number;
  angle: number;
  vx: number;
  vy: number;
  spin: number;
}
export interface Limites {
  left: number;
  right: number;
  top: number;
  bottom: number;
}

/** Atrito da mesa. Sem bater em nada, a foto anda velocidade / ATRITO. */
export const ATRITO = 2.4;
const BOUNCE = 0.55;

export function avanca(foto: Solta, limits: Limites, seconds: number): Solta {
  const fade = Math.exp(-ATRITO * seconds);
  const next = {
    x: foto.x + foto.vx * seconds,
    y: foto.y + foto.vy * seconds,
    angle: foto.angle + foto.spin * seconds,
    vx: foto.vx * fade,
    vy: foto.vy * fade,
    spin: foto.spin * fade,
  };
  // Na borda ela volta com menos força e gira para o outro lado.
  if ((next.x < limits.left && next.vx < 0) || (next.x > limits.right && next.vx > 0)) {
    next.vx *= -BOUNCE;
    next.spin *= -BOUNCE;
  }
  if ((next.y < limits.top && next.vy < 0) || (next.y > limits.bottom && next.vy > 0)) {
    next.vy *= -BOUNCE;
    next.spin *= -BOUNCE;
  }
  next.x = Math.min(limits.right, Math.max(limits.left, next.x));
  next.y = Math.min(limits.bottom, Math.max(limits.top, next.y));
  return next;
}

export function parada({ vx, vy, spin }: Solta): boolean {
  return Math.hypot(vx, vy) < 6 && Math.abs(spin) < 2;
}
