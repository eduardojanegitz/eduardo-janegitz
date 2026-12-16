/** Como os objetos dos projetos respondem ao clique. Regras puras: `t` vai de 0 a 1. */

const clamp = (value: number) => Math.min(1, Math.max(0, value));
const ease = (t: number) => t * t * (3 - 2 * t);
/** Sobe e desce entre dois instantes. */
const bump = (t: number, from: number, to: number) =>
  Math.sin(Math.PI * clamp((t - from) / (to - from)));

/** Agacha, pula, dá a volta no ar e amassa um pouco ao cair. */
export function jump(t: number): { y: number; stretch: number; turn: number } {
  const air = clamp((t - 0.16) / 0.56);
  return {
    y: 4 * air * (1 - air),
    stretch: 0.14 * bump(t, 0.16, 0.5) - 0.2 * bump(t, 0, 0.2) - 0.16 * bump(t, 0.7, 1),
    turn: ease(air),
  };
}

/** Três batidas de asa, que perdem força. */
export function flap(t: number): number {
  return Math.sin(clamp(t) * Math.PI * 6) * (1 - clamp(t));
}

/** As lupas se afastam, voltam com pressa e quicam uma na outra. */
export function part(t: number): number {
  const apart = t < 0.62 ? ease(bump(t, 0, 0.62)) : 0;
  return apart + 0.16 * bump(t, 0.62, 0.82) + 0.05 * bump(t, 0.82, 1);
}

/** Para onde o avião de papel aponta parado, em radianos. */
const NOSE = (200 * Math.PI) / 180;

/** Um looping que sai na direção do bico e termina no mesmo lugar. `roll` é o quanto ele já girou. */
export function loop(
  t: number,
  wide: number,
  tall: number,
): { x: number; y: number; roll: number } {
  const start = Math.atan2(Math.sin(NOSE) / tall, Math.cos(NOSE) / wide);
  const at = start - 2 * Math.PI * ease(clamp(t));
  // O giro de verdade na elipse, contado sem dar saltos.
  const heading = (angle: number) => {
    const turns = Math.round(angle / (2 * Math.PI)) * 2 * Math.PI;
    return Math.atan2(tall * Math.sin(angle - turns), wide * Math.cos(angle - turns)) + turns;
  };
  return {
    x: -wide * (Math.sin(at) - Math.sin(start)),
    y: tall * (Math.cos(at) - Math.cos(start)),
    roll: heading(at) - heading(start),
  };
}
