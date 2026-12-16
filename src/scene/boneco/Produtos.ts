import {
  BufferGeometry,
  CapsuleGeometry,
  CylinderGeometry,
  DoubleSide,
  ExtrudeGeometry,
  Float32BufferAttribute,
  Group,
  Shape,
  SphereGeometry,
  TorusGeometry,
  Vector3,
} from 'three';
import { cascade, type Mola } from './fases';
import { discard, part, slab, stroke, type Triple } from './formas';

/** O projeto que está na janela, pelo `data-projeto` dela. */
export type Produto = 'deresenha' | 'meluno' | 'duossie' | 'pediste' | 'estudos';

const INK = '#14241e';
const points = (...list: Triple[]) => list.map((point) => new Vector3(...point));

/** Contorno de cantos redondos, com a espessura de uma peça de jogo. */
function token(corners: [number, number][], radius: number): ExtrudeGeometry {
  const shape = new Shape();
  corners.forEach(([x, y], i) => {
    const [px, py] = corners.at(i - 1)!;
    const [nx, ny] = corners[(i + 1) % corners.length]!;
    const before = radius / Math.hypot(px - x, py - y);
    const after = radius / Math.hypot(nx - x, ny - y);
    const start: [number, number] = [x + (px - x) * before, y + (py - y) * before];
    if (i) shape.lineTo(...start);
    else shape.moveTo(...start);
    shape.quadraticCurveTo(x, y, x + (nx - x) * after, y + (ny - y) * after);
  });
  shape.closePath();
  return thick(shape);
}

function thick(shape: Shape): ExtrudeGeometry {
  const bevel = { bevelThickness: 0.05, bevelSize: 0.05, bevelOffset: -0.05, bevelSegments: 5 };
  const geometry = new ExtrudeGeometry(shape, { depth: 0.16, curveSegments: 14, ...bevel });
  return geometry.translate(0, 0, -0.08);
}

/** Olhos e boca na frente da peça. */
function face(group: Group, y: number, z: number, happy = false): void {
  if (happy) {
    for (const side of [-1, 1]) {
      const x = side * 0.09;
      const eye = points([x - 0.042, y + 0.02, z], [x, y + 0.058, z], [x + 0.042, y + 0.02, z]);
      stroke(group, eye, 0.015, INK, 12);
    }
    const mouth = points(
      [-0.075, y - 0.06, z],
      [-0.035, y - 0.1, z],
      [0.035, y - 0.1, z],
      [0.075, y - 0.06, z],
    );
    return stroke(group, mouth, 0.015, INK, 16);
  }
  for (const side of [-1, 1])
    part(group, new CapsuleGeometry(0.021, 0.05, 5, 12), INK, [side * 0.075, y + 0.035, z]);
  const mouth = part(group, new CapsuleGeometry(0.014, 0.06, 4, 10), INK, [0, y - 0.075, z]);
  mouth.rotation.z = Math.PI / 2;
}

/** A turma do DeResenha: as seis peças que a pessoa escolhe para jogar. */
function makeGang(): Group[] {
  const star = Array.from({ length: 10 }, (_, i): [number, number] => {
    const angle = Math.PI / 2 + (i * Math.PI) / 5;
    const far = i % 2 ? 0.165 : 0.29;
    return [Math.cos(angle) * far, Math.sin(angle) * far];
  });
  const round = new Shape().absarc(0, 0, 0.24, 0, Math.PI * 2, false) as Shape;
  const half = new Shape();
  half.moveTo(0.2, -0.13);
  half.quadraticCurveTo(0.27, -0.13, 0.265, -0.06);
  half.bezierCurveTo(0.23, 0.22, -0.23, 0.22, -0.265, -0.06);
  half.quadraticCurveTo(-0.27, -0.13, -0.2, -0.13);
  half.closePath();
  const pill = new Shape();
  pill.absarc(0, 0.12, 0.145, 0, Math.PI, false);
  pill.absarc(0, -0.12, 0.145, Math.PI, Math.PI * 2, false);
  pill.closePath();
  const brick: [number, number][] = [
    [0.21, -0.22],
    [0.21, 0.22],
    [-0.21, 0.22],
    [-0.21, -0.22],
  ];
  const pin: [number, number][] = [
    [0.29, -0.22],
    [0, 0.31],
    [-0.29, -0.22],
  ];
  const z = 0.134;
  /** Contorno, cor, altura do rosto, lugar e inclinação. Na ordem em que chegam. */
  const gang: [ExtrudeGeometry, string, number, Triple, number][] = [
    [token(pin, 0.09), '#b3a5fb', -0.06, [-0.44, 0.26, -0.16], 0.08],
    [thick(pill), '#4fbd93', 0.06, [0, 0.32, -0.16], 0],
    [token(star, 0.045), '#f08a3c', -0.005, [0.45, 0.26, -0.16], -0.1],
    [token(brick, 0.12), '#ffc23d', 0.02, [-0.46, -0.2, 0.14], 0.06],
    [thick(half), '#6ec1ff', 0.0, [0.46, -0.28, 0.14], -0.05],
    [thick(round), '#e8507c', 0.01, [0, -0.19, 0.22], 0],
  ];
  return gang.map(([geometry, color, y, at, lean], i) => {
    const piece = new Group();
    const body = new Group();
    part(body, geometry, color);
    face(body, y, z, i === gang.length - 1);
    body.position.set(...at);
    body.rotation.z = lean;
    piece.add(body);
    return piece;
  });
}

/** O passarinho do Meluno. */
function makeBird(): Group {
  const group = new Group();
  part(group, new SphereGeometry(0.44, 48, 32), '#5fd39a').scale.set(1.03, 1, 0.95);
  const belly = part(group, new SphereGeometry(0.25, 32, 24), '#e9fbf1', [0, -0.13, 0.26]);
  belly.scale.set(1, 0.85, 0.72);
  const beak = part(group, new SphereGeometry(0.075, 24, 16), '#ffb547', [0, 0.02, 0.44]);
  beak.scale.set(1.1, 0.6, 0.8);
  for (const side of [-1, 1]) {
    const x = side * 0.153;
    const eye = points([x - 0.06, 0.115, 0.402], [x, 0.168, 0.4], [x + 0.06, 0.115, 0.402]);
    stroke(group, eye, 0.019, '#10302b', 16);
    const cheek = part(group, new SphereGeometry(0.06, 20, 14), '#f2a48f', [side * 0.27, 0, 0.315]);
    cheek.scale.z = 0.4;
    const wing = part(group, new SphereGeometry(0.2, 28, 20), '#46bf86', [side * 0.5, 0.16, 0]);
    wing.scale.set(1, 0.42, 0.35);
    wing.rotation.z = side * 0.75;
    const foot = new CapsuleGeometry(0.04, 0.06, 6, 14);
    part(group, foot, '#ffb547', [side * 0.12, -0.44, 0.1]).rotation.x = Math.PI / 2;
  }
  const tuft = part(group, new SphereGeometry(0.1, 20, 14), '#46bf86', [0.02, 0.49, 0]);
  tuft.scale.set(0.5, 1.1, 0.5);
  tuft.rotation.z = -0.4;
  return group;
}

/** Duas lupas cruzadas, como os dois círculos da marca do Duossie. */
function makeLenses(): Group {
  const group = new Group();
  for (const side of [-1, 1]) {
    const color = side < 0 ? '#f4f7ff' : '#a8640f';
    const lens = new Group();
    lens.position.set(side * 0.2, 0.17, 0);
    lens.rotation.y = side * 0.22;
    part(lens, new TorusGeometry(0.31, 0.05, 16, 56), color);
    const look = { transparent: true, opacity: 0.25, roughness: 0.08 };
    const glass = part(lens, new CylinderGeometry(0.3, 0.3, 0.02, 48), '#cfe0ff', [0, 0, 0], look);
    glass.rotation.x = Math.PI / 2;
    glass.castShadow = false;
    const handle = new Group();
    handle.rotation.z = side * 0.5;
    part(handle, new CapsuleGeometry(0.055, 0.26, 8, 20), '#14161c', [0, -0.54, 0]);
    part(handle, new CylinderGeometry(0.042, 0.042, 0.1, 20), color, [0, -0.36, 0]);
    lens.add(handle);
    group.add(lens);
  }
  return group;
}

/** A comanda do Pediste, com as etapas do pedido. */
function makeOrder(): Group {
  const group = new Group();
  const black = '#161616';
  part(group, slab(0.86, 1, 0.1, 0.05), black, [0.04, -0.04, -0.05]);
  part(group, slab(0.86, 1, 0.1, 0.05), '#fffdf6');
  part(group, slab(0.36, 0.13, 0.13, 0.05), '#ff5a2e', [0, 0.49, 0.02]);
  const steps: [string, number, string][] = [
    ['#2b5bff', 0.4, black],
    ['#2b5bff', 0.3, black],
    ['#ff5a2e', 0.4, '#f2cc45'],
  ];
  steps.forEach(([color, width, text], i) => {
    const y = 0.28 - i * 0.22;
    const dot = part(group, new CylinderGeometry(0.085, 0.085, 0.05, 32), color, [-0.26, y, 0.06]);
    dot.rotation.x = Math.PI / 2;
    const check = points([-0.3, y, 0.092], [-0.27, y - 0.032, 0.092], [-0.215, y + 0.035, 0.092]);
    if (i < 2) stroke(group, check, 0.013, '#ffffff', 12);
    part(group, slab(width, 0.07, 0.04, 0.02), text, [width / 2 - 0.09, y, 0.055]);
  });
  part(group, slab(0.68, 0.14, 0.07, 0.03), '#f2cc45', [0, -0.39, 0.06]);
  return group;
}

/** Um avião de papel para os estudos, por causa do AeroDev. */
function makePlane(): Group {
  const paper = new Group();
  const sheet = (color: string, ...corners: Triple[]) => {
    const geometry = new BufferGeometry();
    geometry.setAttribute('position', new Float32BufferAttribute(corners.flat(), 3));
    geometry.computeVertexNormals();
    part(paper, geometry, color, [0, 0, 0], { side: DoubleSide, roughness: 0.7, clearcoat: 0 });
  };
  const nose: Triple = [0, 0, 0.72];
  const keel: Triple = [0, -0.26, -0.45];
  sheet('#ffffff', nose, [-0.58, 0.1, -0.5], [-0.06, 0, -0.5]);
  sheet('#ffffff', nose, [0.06, 0, -0.5], [0.58, 0.1, -0.5]);
  sheet('#c9d7ff', nose, [-0.06, 0, -0.5], keel);
  sheet('#a9bdf2', nose, keel, [0.06, 0, -0.5]);
  paper.rotation.y = -0.95;
  const tipped = new Group();
  tipped.rotation.x = 0.85;
  tipped.add(paper);
  const group = new Group();
  group.rotation.z = -0.3;
  group.add(tipped);
  return group;
}

/** Altura e tamanho de cada um, para todos terem o mesmo peso na tela. */
const FIT: Record<Produto, { y: number; scale: number }> = {
  deresenha: { y: 0, scale: 0.78 },
  meluno: { y: 0, scale: 0.7 },
  duossie: { y: 0, scale: 0.74 },
  pediste: { y: 0, scale: 0.64 },
  estudos: { y: 0, scale: 0.74 },
};

/** O objeto de cada projeto, acima do boneco ou, no celular, ao lado. Um projeto por vez. */
export class Produtos {
  readonly group = new Group();
  private readonly pieces: Record<Produto, Group[]> = {
    deresenha: makeGang(),
    meluno: [makeBird()],
    duossie: [makeLenses()],
    pediste: [makeOrder()],
    estudos: [makePlane()],
  };
  private readonly springs = Object.fromEntries(
    Object.entries(this.pieces).map(([name, list]) => [
      name,
      list.map(() => ({ at: 0, speed: 0 })),
    ]),
  ) as Record<Produto, Mola[]>;

  constructor() {
    for (const list of Object.values(this.pieces))
      for (const piece of list) {
        piece.visible = false;
        this.group.add(piece);
      }
  }

  /** Devolve verdadeiro enquanto algo ainda se mexe. No celular eles sobem; no computador, descem. */
  update(wanted: Produto | null, beside: boolean, seconds: number): boolean {
    let moving = false;
    const from = beside ? -1.5 : 1.5;
    for (const name of Object.keys(this.pieces) as Produto[]) {
      const others = Object.entries(this.springs).some(
        ([other, list]) => other !== name && list.some(({ at }) => at > 0.5),
      );
      const { springs, still } = cascade(this.springs[name], wanted === name && !others, seconds);
      this.springs[name] = springs;
      moving ||= !still || (wanted === name && others);
      const { y, scale } = FIT[name];
      this.pieces[name].forEach((piece, i) => {
        const gone = 1 - springs[i]!.at;
        piece.visible = gone < 0.99;
        piece.position.y = y + from * gone;
        piece.rotation.z = 0.4 * gone * (i % 2 ? -1 : 1);
        piece.scale.setScalar(scale);
      });
    }
    return moving;
  }

  /** Quanto há de objeto em cena, de 0 a 1. */
  get shown(): number {
    return Math.min(1, Math.max(...Object.values(this.springs).map((list) => list[0]!.at)));
  }

  /** Há um objeto chegando: vale uma olhada. */
  get arriving(): boolean {
    return Object.values(this.springs).some((list) => list.some(({ speed }) => speed > 0.4));
  }

  dispose(): void {
    discard(this.group);
  }
}
