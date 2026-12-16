import {
  CatmullRomCurve3,
  Mesh,
  MeshPhysicalMaterial,
  SphereGeometry,
  TubeGeometry,
  Vector3,
  type BufferGeometry,
  type MeshPhysicalMaterialParameters,
  type Object3D,
} from 'three';
import { RoundedBoxGeometry } from 'three/examples/jsm/geometries/RoundedBoxGeometry.js';

export type Triple = [number, number, number];

/** As formas dos objetos feitos em código, todas com o mesmo acabamento de brinquedo. */
export function part(
  parent: Object3D,
  geometry: BufferGeometry,
  color: string,
  at: Triple = [0, 0, 0],
  look: MeshPhysicalMaterialParameters = {},
): Mesh {
  const material = new MeshPhysicalMaterial({ color, roughness: 0.45, clearcoat: 0.3, ...look });
  const mesh = new Mesh(geometry, material);
  mesh.position.set(...at);
  mesh.castShadow = mesh.receiveShadow = true;
  parent.add(mesh);
  return mesh;
}

export const slab = (width: number, height: number, depth: number, radius: number) =>
  new RoundedBoxGeometry(width, height, depth, 5, radius);

/** Traço arredondado que passa pelos pontos. */
export function stroke(
  parent: Object3D,
  points: Vector3[],
  radius: number,
  color: string,
  segments = Math.max(48, points.length),
): void {
  part(parent, new TubeGeometry(new CatmullRomCurve3(points), segments, radius, 10), color);
  for (const end of [points[0]!, points.at(-1)!])
    part(parent, new SphereGeometry(radius, 12, 8), color, end.toArray());
}

export function discard(object: Object3D): void {
  object.traverse((child) => {
    if (!(child instanceof Mesh)) return;
    (child.geometry as BufferGeometry).dispose();
    (child.material as MeshPhysicalMaterial).dispose();
  });
}
