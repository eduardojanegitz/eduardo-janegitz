import {
  CatmullRomCurve3,
  CylinderGeometry,
  ExtrudeGeometry,
  ShapeGeometry,
  Mesh,
  MeshBasicMaterial,
  type MeshPhysicalMaterial,
  Group,
  Shape,
  SphereGeometry,
  Vector2,
  Vector3,
} from 'three';
import type { Boneco, Hugging } from './Boneco';
import { spring, type Mola } from './fases';
import { discard, part, slab, stroke, type Triple } from './formas';
import { approach } from './ritmo';
import { FLASH, flash, HOBBIES, STEER, steer, STRUM, type Hobby } from './hobby';

const INK = '#0b1230';
const CORAL = '#ff8f6b';
const PAPER = '#f4f7ff';
/** Uma luz do volante apagada. */
const DARK = '#2c3769';

/**
 * Onde cada objeto fica no corpo, ou ao lado dele no celular. `hands` são pontos do próprio
 * objeto: se ele balança ou gira, as mãos vão junto.
 */
const PLACES: Record<
  Hobby,
  {
    held: { at: Triple; turn: Triple; scale: number };
    beside: { at: Triple; turn: Triple; scale: number };
    hands: [Triple, Triple];
    twist: [number, number];
    elbow?: Triple;
    clasp?: boolean;
  }
> = {
  violao: {
    held: { at: [-0.12, -0.25, 0.3], turn: [-0.08, 0.12, 0.5], scale: 0.8 },
    beside: { at: [-1.0, 0.1, 0.2], turn: [0, 0.2, 0.42], scale: 0.8 },
    hands: [
      [0.02, 0.03, 0.12],
      [0.44, 0, 0.042],
    ],
    // O cotovelo para baixo e este giro deixam a palma por baixo do braço do violão.
    twist: [-0.8, 0.51],
    elbow: [-0.16, -0.99, 0],
    clasp: true,
  },
  fotos: {
    held: { at: [0, -0.2, 0.38], turn: [0.05, 0, 0], scale: 0.74 },
    beside: { at: [-0.86, 0.2, 0.2], turn: [0, 0.3, 0.08], scale: 0.9 },
    hands: [
      [-0.3, -0.03, 0.02],
      [0.3, -0.03, 0.02],
    ],
    twist: [-0.8, 0.8],
  },
  largada: {
    held: { at: [0, -0.2, 0.37], turn: [-0.12, 0, 0], scale: 0.78 },
    beside: { at: [-0.88, 0.22, 0.2], turn: [0, 0.3, 0.06], scale: 0.82 },
    hands: [
      [-0.36, 0, 0],
      [0.36, 0, 0],
    ],
    twist: [-0.8, 0.8],
  },
};

/** De frente para quem visita: o cilindro deitado no eixo z. */
function disc(parent: Group, radius: number, depth: number, color: string, at: Triple, look = {}) {
  const geometry = new CylinderGeometry(radius, radius, depth, 40);
  const mesh = part(parent, geometry, color, at, look);
  mesh.rotation.x = Math.PI / 2;
  return mesh;
}

/** Violão de aço, da cor do dele. O braço segue o eixo x, e o centro do corpo é a origem. */
function makeGuitar(): Group {
  const group = new Group();
  const half: [number, number][] = [
    [-0.245, 0],
    [-0.215, 0.12],
    [-0.12, 0.19],
    [-0.01, 0.165],
    [0.06, 0.128],
    [0.14, 0.145],
    [0.21, 0.105],
    [0.235, 0],
  ];
  const ring = [
    ...half,
    ...half
      .slice(1, -1)
      .toReversed()
      .map(([x, y]) => [x, -y] as const),
  ];
  const curve = new CatmullRomCurve3(
    ring.map(([x, y]) => new Vector3(x, y, 0)),
    true,
  );
  const body = (grow: number, depth: number, bevel: number) =>
    new ExtrudeGeometry(
      new Shape(curve.getPoints(90).map(({ x, y }) => new Vector2(x * grow, y * grow))),
      { depth, bevelSize: bevel, bevelThickness: bevel, bevelSegments: 5 },
    );
  part(group, body(1, 0.09, 0.014), '#9c5226', [0, 0, -0.06]);
  part(group, body(0.955, 0.012, 0.006), '#f0a24a', [0, 0, 0.038], { clearcoat: 0.8 });
  disc(group, 0.066, 0.006, PAPER, [0.075, 0, 0.056]);
  disc(group, 0.054, 0.008, '#2a1610', [0.075, 0, 0.0565]);
  part(group, slab(0.035, 0.15, 0.018, 0.008), '#3b2015', [-0.125, 0, 0.062]);
  part(group, slab(0.42, 0.058, 0.04, 0.014), '#7a3f20', [0.41, 0, 0.035]);
  part(group, slab(0.49, 0.052, 0.014, 0.006), '#2a1610', [0.375, 0, 0.062]);
  for (let i = 0; i < 9; i++)
    part(group, slab(0.005, 0.05, 0.004, 0.002), '#d9e2f7', [
      0.6 - i * (0.052 - i * 0.0014),
      0,
      0.07,
    ]);
  const head = new Group();
  head.position.set(0.675, 0, 0.034);
  head.rotation.y = 0.16;
  part(head, slab(0.14, 0.088, 0.032, 0.014), '#7a3f20');
  for (const side of [-1, 1])
    for (const x of [-0.042, 0, 0.042])
      part(head, new SphereGeometry(0.014, 14, 10), PAPER, [x, side * 0.055, 0]);
  group.add(head);
  for (let i = 0; i < 6; i++) {
    const y = (i - 2.5) * 0.0078;
    const string = new CylinderGeometry(0.0016, 0.0016, 0.75, 6);
    part(group, string, PAPER, [0.25, y, 0.0745]).rotation.z = Math.PI / 2;
  }
  return group;
}

/** Câmera de filme, com a lente para quem visita. */
function makeCamera(): Group {
  const group = new Group();
  part(group, slab(0.54, 0.25, 0.16, 0.035), CORAL, [0, -0.03, 0]);
  part(group, slab(0.54, 0.09, 0.165, 0.03), PAPER, [0, 0.115, 0]);
  part(group, slab(0.2, 0.09, 0.15, 0.03), PAPER, [0, 0.175, 0]);
  part(group, slab(0.13, 0.05, 0.03, 0.012), '#fff3c9', [0, 0.18, 0.072], { roughness: 0.2 });
  part(group, new CylinderGeometry(0.03, 0.03, 0.04, 24), CORAL, [-0.18, 0.17, 0]);
  part(group, new CylinderGeometry(0.04, 0.04, 0.03, 24), INK, [0.19, 0.168, 0]);
  disc(group, 0.125, 0.06, PAPER, [0, -0.02, 0.09]);
  disc(group, 0.108, 0.11, INK, [0, -0.02, 0.105]);
  disc(group, 0.078, 0.012, '#24408f', [0, -0.02, 0.158], { roughness: 0.08, clearcoat: 1 });
  disc(group, 0.042, 0.014, '#0b1230', [0, -0.02, 0.159], { roughness: 0.08, clearcoat: 1 });
  part(group, new SphereGeometry(0.014, 14, 10), '#ffffff', [-0.032, 0.015, 0.162]);
  return group;
}

/** Volante de Fórmula 1, no formato de borboleta: as cinco luzes da largada e os botões. */
function makeWheel(): Group {
  const group = new Group();
  part(group, slab(0.34, 0.2, 0.07, 0.045), INK, [0, 0.015, 0]);
  part(group, slab(0.2, 0.17, 0.065, 0.04), INK, [0, -0.07, 0]);
  for (const side of [-1, 1]) {
    const at = (points: Triple[]) => points.map(([x, y, z]) => new Vector3(side * x, y, z));
    // Os dois braços que ligam o miolo à pega, com um vão entre eles.
    stroke(group, at([[0.12, 0.095, 0], [0.22, 0.135, 0], [0.31, 0.12, 0]]), 0.03, INK); // prettier-ignore
    stroke(group, at([[0.13, -0.02, 0], [0.22, -0.045, 0], [0.32, -0.05, 0]]), 0.026, INK); // prettier-ignore
    stroke(group, at([[0.29, 0.135, 0], [0.345, 0.08, 0], [0.345, -0.05, 0], [0.3, -0.15, 0]]), 0.046, CORAL); // prettier-ignore
  }
  part(group, slab(0.17, 0.085, 0.02, 0.012), '#3f7bff', [0, 0.035, 0.034], { roughness: 0.2 });
  for (let i = 0; i < 5; i++)
    part(group, new SphereGeometry(0.0135, 16, 12), DARK, [(i - 2) * 0.037, 0.098, 0.032]).name =
      'luz';
  const buttons: [number, number, string][] = [
    [-0.128, 0.06, '#ffc23d'],
    [0.128, 0.06, '#7be3ac'],
    [-0.128, 0.005, PAPER],
    [0.128, 0.005, PAPER],
    [-0.055, -0.04, '#ff6f91'],
    [0.055, -0.04, '#6ec1ff'],
  ];
  for (const [x, y, color] of buttons) disc(group, 0.019, 0.03, color, [x, y, 0.036]);
  disc(group, 0.034, 0.03, CORAL, [0, -0.1, 0.034]);
  disc(group, 0.016, 0.036, PAPER, [0, -0.1, 0.034]);
  return group;
}

/** Clarão de quatro pontas, na frente do flash. */
function makeGlare(): Mesh<ShapeGeometry, MeshBasicMaterial> {
  const points = Array.from({ length: 8 }, (_, i) => {
    const far = i % 2 ? 0.07 : 0.27;
    const angle = (i / 8) * Math.PI * 2;
    return new Vector2(Math.cos(angle) * far, Math.sin(angle) * far);
  });
  const material = new MeshBasicMaterial({
    color: '#ffffff',
    transparent: true,
    depthWrite: false,
    toneMapped: false,
  });
  const glare = new Mesh(new ShapeGeometry(new Shape(points)), material);
  glare.position.set(0, 0.18, 0.2);
  return glare;
}

/** O violão, a câmera e o volante de "Fora dele". Um de cada vez, nas mãos dele. */
export class Hobbies {
  private readonly objects: Record<Hobby, Group> = {
    violao: makeGuitar(),
    fotos: makeCamera(),
    largada: makeWheel(),
  };
  private readonly springs: Record<Hobby, Mola> = {
    violao: { at: 0, speed: 0 },
    fotos: { at: 0, speed: 0 },
    largada: { at: 0, speed: 0 },
  };
  private readonly glare = makeGlare();
  private readonly lamps: MeshPhysicalMaterial[] = [];
  private clock = 0;
  private shot = -10;
  private turned = -10;
  /** O lado das cordas em que a mão está, e onde ela já chegou. */
  private readonly strum = { since: -10, side: 0, at: 0 };

  constructor(boneco: Boneco) {
    for (const object of Object.values(this.objects)) object.visible = false;
    boneco.carry(...Object.values(this.objects));
    this.objects.fotos.add(this.glare);
    this.glare.visible = false;
    this.objects.largada.traverse((child) => {
      if (child.name === 'luz') this.lamps.push((child as Mesh).material as MeshPhysicalMaterial);
    });
  }

  /** Uma corda foi tocada: a mão atravessa todas. Toques seguidos contam como um só. */
  play(): void {
    const { strum, clock } = this;
    if (clock - strum.since < STRUM.again) return;
    strum.side = strum.side > 0 ? -1 : 1;
    strum.since = clock;
  }

  shoot(): void {
    this.shot = this.clock;
  }

  /** As luzes da largada, repetidas no volante. */
  light(count: number): void {
    this.lamps.forEach((lamp, i) => {
      lamp.color.set(i < count ? CORAL : DARK);
      lamp.emissive.set(i < count ? CORAL : '#000000');
    });
  }

  drive(): void {
    this.turned = this.clock;
  }

  /** `free`: as mãos já largaram o objeto da trajetória. Devolve verdadeiro enquanto algo se mexe. */
  update(wanted: Hobby | null, beside: boolean, free: boolean, seconds: number): boolean {
    this.clock += seconds;
    const { strum, clock } = this;
    let moving = clock - this.shot < FLASH || clock - this.turned < STEER;

    const resting = clock - strum.since > STRUM.rest;
    const side = resting ? 0 : strum.side;
    strum.at = approach(strum.at, side, resting ? 7 : 24, seconds);
    moving ||= !resting || Math.abs(strum.at) > 0.01;

    for (const name of HOBBIES) {
      const others = HOBBIES.some((other) => other !== name && this.springs[other].at > 0.5);
      const target = wanted === name && free && !others ? 1 : 0;
      const mola = (this.springs[name] = spring(this.springs[name], target, seconds));
      moving ||= mola.at !== target || mola.speed !== 0 || (wanted === name && !target);
      const object = this.objects[name];
      object.visible = mola.at > 0.01;
      if (!object.visible) continue;
      const gone = 1 - mola.at;
      const { at, turn, scale } = PLACES[name][beside ? 'beside' : 'held'];
      object.position.set(at[0], at[1] - 0.95 * gone, at[2]);
      object.rotation.set(turn[0] + 0.5 * gone, turn[1], turn[2]);
      object.scale.setScalar(scale);
    }
    const { violao, fotos, largada } = this.objects;
    violao.rotation.z += strum.at * 0.018;
    largada.rotation.z += steer(clock - this.turned);
    const light = flash(clock - this.shot);
    fotos.position.y += light * 0.025;
    fotos.rotation.x -= light * 0.09;
    this.glare.visible = light > 0.01;
    this.glare.scale.setScalar(0.5 + light * 0.9);
    this.glare.material.opacity = light;
    return moving;
  }

  /** As mãos, em pontos do próprio objeto. No celular ele está ao lado, e os braços, soltos. */
  pose(boneco: Boneco): Hugging | null {
    const name = HOBBIES.reduce((a, b) => (this.springs[b].at > this.springs[a].at ? b : a));
    const object = this.objects[name];
    if (!object.visible) return null;
    const hug = Math.min(1, Math.max(0, this.springs[name].at * 1.3 - 0.2));
    object.updateMatrix();
    const { hands, twist, elbow, clasp } = PLACES[name];
    const [left, right] = hands.map((point, i) => {
      const at = new Vector3(...point);
      if (name === 'violao' && i === 0) at.y -= this.strum.at * STRUM.reach;
      return boneco.spot(...at.applyMatrix4(object.matrix).toArray());
    });
    const held: [Vector3, Vector3] = [left!, right!];
    return { turn: 0, roll: 0, hug, hands: held, grip: twist, elbow, clasp, shut: 0, blush: 0 };
  }

  /** Quanto há de objeto em cena ao lado dele, para a seta subir. */
  get stacked(): number {
    return Math.min(1, Math.max(...HOBBIES.map((name) => this.springs[name].at)));
  }

  /** Há um objeto chegando: vale uma olhada. */
  get arriving(): boolean {
    return HOBBIES.some((name) => this.springs[name].speed > 0.4);
  }

  dispose(): void {
    Object.values(this.objects).forEach(discard);
    this.glare.geometry.dispose();
    this.glare.material.dispose();
  }
}
