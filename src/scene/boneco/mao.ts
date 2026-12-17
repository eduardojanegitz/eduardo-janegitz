import { Vector3 } from 'three';

/**
 * A mão direita da tela, que fecha em volta do braço do violão. A malha veio com os dedos
 * abertos: aqui eles ganham duas juntas, e o polegar, uma. Medidas a partir do cotovelo, com a
 * mão em repouso: `u` vai do cotovelo aos dedos, `v` sai da palma, e `w` atravessa a mão.
 */
const U = new Vector3(0.138, -0.145, 0.03).normalize();
const V = new Vector3(0, 0, 1).addScaledVector(U, -U.z).normalize();
export const ACROSS = new Vector3().crossVectors(U, V);

type Spot = [u: number, v: number, w: number];
const place = ([u, v, w]: Spot) =>
  new Vector3().addScaledVector(U, u).addScaledVector(V, v).addScaledVector(ACROSS, w);

/** Onde cada junta dobra. */
export const JOINTS = {
  knuckle: place([0.272, 0.042, 0]),
  finger: place([0.322, 0.056, 0]),
  thumb: place([0.195, 0.05, -0.08]),
};
/** Quanto cada junta dobra com a mão fechada, em radianos. */
export const CLOSED = { knuckle: 1.35, finger: 0.7, thumb: 0.75 };
/** O meio do que a mão segura. */
export const GRASP = place([0.243, 0.078, -0.03]);

const ramp = (from: number, to: number, x: number) => {
  const t = Math.min(1, Math.max(0, (x - from) / (to - from)));
  return t * t * (3 - 2 * t);
};

/** Quanto um ponto da mão segue cada junta: os nós dos dedos, o meio deles e o polegar. */
export function follow(point: Vector3): [knuckle: number, finger: number, thumb: number] {
  const [u, v, w] = [point.dot(U), point.dot(V), point.dot(ACROSS)];
  const along = (u - 0.195) * 0.76 - (w + 0.075) * 0.65;
  const thumb =
    u < 0.29 ? ramp(0.005, 0.04, along) * ramp(0.042, 0.058, v) * ramp(-0.078, -0.096, w) : 0;
  const bent = ramp(0.258, 0.288, u) * (1 - thumb);
  const tip = ramp(0.308, 0.336, u) * bent;
  return [bent - tip, tip, thumb];
}
