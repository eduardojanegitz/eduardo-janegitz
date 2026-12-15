import { Quaternion, Vector3, type Object3D } from 'three';

/** Um braço em repouso: onde ficam ombro, cotovelo e palma, no espaço do corpo. */
export interface Limb {
  shoulder: Vector3;
  elbow: Vector3;
  palm: Vector3;
}

/**
 * Leva a palma até um ponto, dobrando o cotovelo para o lado de `pole`.
 * Se o ponto estiver longe demais, o braço estica na direção dele.
 */
export function reachTo(limb: Limb, target: Vector3, pole: Vector3): [Quaternion, Quaternion] {
  const upper = limb.elbow.clone().sub(limb.shoulder);
  const fore = limb.palm.clone().sub(limb.elbow);
  const [a, b] = [upper.length(), fore.length()];
  const line = target.clone().sub(limb.shoulder);
  const reach = Math.min((a + b) * 0.999, Math.max(Math.abs(a - b) + 1e-3, line.length()));
  line.normalize();
  const side = pole.clone().addScaledVector(line, -pole.dot(line)).normalize();
  const along = (a * a + reach * reach - b * b) / (2 * a * reach);
  const bend = Math.sqrt(Math.max(0, 1 - along * along));
  const elbow = line
    .clone()
    .multiplyScalar(along * a)
    .addScaledVector(side, bend * a);
  const palm = line.multiplyScalar(reach).sub(elbow);
  const first = new Quaternion().setFromUnitVectors(upper.normalize(), elbow.normalize());
  const second = new Quaternion().setFromUnitVectors(
    fore.normalize(),
    palm.normalize().applyQuaternion(first.clone().invert()),
  );
  return [first, second];
}

/** Quanto o braço pode esticar para alcançar, como em desenho animado. */
const STRETCH = 1.3;

/**
 * Mistura a pose solta do braço com a do abraço. `twist` gira o antebraço no próprio
 * eixo, para a palma encostar em vez de olhar para cima.
 */
export function embrace(
  arm: { upper: Object3D; fore: Object3D },
  limb: Limb,
  target: Vector3,
  pole: Vector3,
  twist: number,
  amount: number,
): void {
  arm.upper.scale.setScalar(1);
  if (amount <= 0) return;
  const full = limb.shoulder.distanceTo(limb.elbow) + limb.elbow.distanceTo(limb.palm);
  const needed = target.distanceTo(limb.shoulder) / full;
  arm.upper.scale.setScalar(1 + (Math.min(STRETCH, Math.max(1, needed)) - 1) * amount);
  const [upper, fore] = reachTo(limb, target, pole);
  const axis = limb.palm.clone().sub(limb.elbow).normalize();
  fore.multiply(new Quaternion().setFromAxisAngle(axis, twist));
  arm.upper.quaternion.slerp(upper, amount);
  arm.fore.quaternion.slerp(fore, amount);
}
