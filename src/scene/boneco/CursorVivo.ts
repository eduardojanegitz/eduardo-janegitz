import {
  CapsuleGeometry,
  ExtrudeGeometry,
  Group,
  Mesh,
  MeshBasicMaterial,
  MeshPhysicalMaterial,
  Shape,
  SphereGeometry,
  TorusGeometry,
  type BufferGeometry,
  type Material,
} from 'three';

/** Contorno da seta, com a ponta na origem: é ela que marca o lugar do clique. */
const ARROW: [number, number][] = [
  [0, 0],
  [0, -1.5],
  [0.36, -1.17],
  [0.6, -1.72],
  [0.86, -1.6],
  [0.62, -1.07],
  [1.1, -1.04],
];
const ROUND = 0.11;

function arrowGeometry(): ExtrudeGeometry {
  const shape = new Shape();
  ARROW.forEach(([x, y], i) => {
    const toward = ([u, v]: [number, number]): [number, number] => {
      const length = Math.hypot(u - x, v - y);
      const t = Math.min(ROUND, length * 0.45) / length;
      return [x + (u - x) * t, y + (v - y) * t];
    };
    const before = toward(ARROW.at(i - 1) ?? [0, 0]);
    const after = toward(ARROW[(i + 1) % ARROW.length] ?? [0, 0]);
    if (i) shape.lineTo(...before);
    else shape.moveTo(...before);
    shape.quadraticCurveTo(x, y, ...after);
  });
  const geometry = new ExtrudeGeometry(shape, {
    depth: 0.16,
    bevelSize: 0.17,
    bevelThickness: 0.17,
    bevelSegments: 12,
    curveSegments: 10,
  });
  geometry.translate(0, 0, -0.08);
  return geometry;
}

/** O cursor de quem visita, com rosto: representa a IA que trabalha junto. */
export class CursorVivo {
  readonly group = new Group();
  private readonly face = new Group();
  private readonly eyes: Group[];
  private readonly body = new Group();

  constructor() {
    const shell = new MeshPhysicalMaterial({ color: '#f4f7ff', roughness: 0.28, clearcoat: 1 });
    const ink = new MeshPhysicalMaterial({ color: '#0b1230', roughness: 0.15, clearcoat: 1 });
    const light = new MeshBasicMaterial({ color: '#fff' });
    const put = (parent: Group, geometry: BufferGeometry, material: Material) => {
      const mesh = new Mesh(geometry, material);
      mesh.castShadow = mesh.receiveShadow = material !== light;
      parent.add(mesh);
      return mesh;
    };
    put(this.body, arrowGeometry(), shell);
    this.eyes = [-0.15, 0.15].map((x) => {
      const eye = new Group();
      eye.position.set(x, 0, 0);
      put(eye, new CapsuleGeometry(0.052, 0.12, 6, 18), ink).scale.z = 0.4;
      put(eye, new SphereGeometry(0.02, 12, 10), light).position.set(0.018, 0.055, 0.022);
      this.face.add(eye);
      return eye;
    });
    const smile = put(this.face, new TorusGeometry(0.07, 0.016, 8, 20, Math.PI), ink);
    smile.rotation.z = Math.PI;
    smile.position.set(0, -0.15, 0.005);
    this.face.position.set(0.35, -0.82, 0.255);
    this.body.add(this.face);
    this.group.add(this.body);
  }

  /** look: direção do olhar; tilt: inclinação pelo movimento; press: 1 no instante do clique. */
  update(look: [number, number], tilt: [number, number], open: number, press: number): void {
    this.face.position.set(0.35 + look[0] * 0.07, -0.82 + look[1] * 0.06, 0.255);
    this.eyes.forEach((eye) => (eye.scale.y = Math.max(0.08, open)));
    this.body.rotation.set(tilt[1] * 0.5, -0.18 + tilt[0] * 0.7, 0.1 - tilt[0] * 0.35);
    this.body.scale.setScalar(1 - press * 0.14);
  }

  dispose(): void {
    this.group.traverse((object) => {
      if (!(object instanceof Mesh)) return;
      const mesh = object as Mesh<BufferGeometry, Material>;
      mesh.geometry.dispose();
      mesh.material.dispose();
    });
  }
}
