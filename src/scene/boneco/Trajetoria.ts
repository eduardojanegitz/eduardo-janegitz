import {
  CapsuleGeometry,
  CatmullRomCurve3,
  CubicBezierCurve3,
  CylinderGeometry,
  Group,
  Mesh,
  MeshPhysicalMaterial,
  SphereGeometry,
  TorusGeometry,
  TubeGeometry,
  Vector3,
  type BufferGeometry,
  type Object3D,
} from 'three';
import { RoundedBoxGeometry } from 'three/examples/jsm/geometries/RoundedBoxGeometry.js';
import { marca } from '@/ui/marca';
import type { Boneco, Hugging } from './Boneco';
import { spring, type Fase, type Mola } from './fases';

type Triple = [number, number, number];

const INK = '#0b1230';
const CORAL = '#ff8f6b';
const PAPER = '#f4f7ff';

/** Os objetos da trajetória, no espaço do corpo: nas mãos dele ou, no celular, ao lado. */
const PLACES = {
  caixa: {
    hands: { at: [0, -0.2, 0.42] as Triple, scale: 0.54, turn: 0 },
    beside: { at: [-0.86, 0.14, 0.2] as Triple, scale: 0.5, turn: 0.35 },
    grip: { x: 0.31, y: -0.02, z: 0.02 },
  },
  notebook: {
    hands: { at: [0, -0.27, 0.42] as Triple, scale: 0.52, turn: 0 },
    beside: { at: [-0.86, 0.08, 0.2] as Triple, scale: 0.52, turn: 0.3 },
    grip: { x: 0.3, y: 0.02, z: 0.02 },
  },
};
/** Orelhas e alto do cabelo, medidos no modelo. */
const HEAD = { ear: 0.315, earY: 0.3, top: 0.955 };

function part(parent: Group, geometry: BufferGeometry, color: string, at: Triple = [0, 0, 0]) {
  const material = new MeshPhysicalMaterial({ color, roughness: 0.45, clearcoat: 0.3 });
  const mesh = new Mesh(geometry, material);
  mesh.position.set(...at);
  mesh.castShadow = mesh.receiveShadow = true;
  parent.add(mesh);
  return mesh;
}

const slab = (width: number, height: number, depth: number, radius: number) =>
  new RoundedBoxGeometry(width, height, depth, 5, radius);

/** Traço arredondado que passa pelos pontos. */
function stroke(parent: Group, points: Vector3[], radius: number, color: string): void {
  const curve = new CatmullRomCurve3(points);
  part(parent, new TubeGeometry(curve, Math.max(48, points.length), radius, 10), color);
  for (const end of [points[0]!, points.at(-1)!])
    part(parent, new SphereGeometry(radius, 12, 8), color, end.toArray());
}

/** Papelão com fita e etiqueta, sem nome nem marca. Tem 1 de largura. */
function makeBox(): Group {
  const group = new Group();
  part(group, slab(1, 0.74, 0.74, 0.05), '#dca26a');
  part(group, slab(0.2, 0.75, 0.752, 0.03), '#f1cf9f', [0, 0.004, 0]);
  part(group, slab(0.34, 0.24, 0.03, 0.015), PAPER, [0.27, 0.12, 0.372]);
  part(group, slab(0.24, 0.035, 0.02, 0.01), INK, [0.27, 0.17, 0.388]);
  part(group, slab(0.16, 0.035, 0.02, 0.01), '#a9b8de', [0.23, 0.11, 0.388]);
  part(group, slab(0.08, 0.035, 0.02, 0.01), CORAL, [0.19, 0.05, 0.388]);
  return group;
}

/** Os traços do logo como pontos. O J se abre onde o E passa por cima, como no desenho. */
function monogram(): Vector3[][] {
  const pairs = (path: string) => {
    const n = (path.match(/-?[\d.]+/g) ?? []).map(Number);
    return Array.from({ length: n.length / 2 }, (_, i) => new Vector3(n[i * 2], n[i * 2 + 1], 0));
  };
  /** Um traço por curva de ponta a ponta; numa quina, começa outro. */
  const trace = (path: string) => {
    const at = pairs(path);
    const runs: Vector3[][] = [];
    for (let i = 0; i + 3 < at.length; i += 3) {
      const curve = new CubicBezierCurve3(at[i], at[i + 1], at[i + 2], at[i + 3]);
      const points = curve.getPoints(32);
      const before = runs.at(-1);
      const turn = before && points[1]!.clone().sub(points[0]!);
      const smooth = before && turn!.dot(before.at(-1)!.clone().sub(before.at(-2)!)) > 0;
      if (smooth) before.push(...points.slice(1));
      else runs.push(points);
    }
    return runs;
  };
  const cut = new CatmullRomCurve3(pairs(marca.logo.corte)).getPoints(40);
  const pieces: Vector3[][] = [];
  for (const run of trace(marca.logo.j)) {
    pieces.push([]);
    for (const point of run) {
      if (cut.every((other) => other.distanceTo(point) > 20)) pieces.at(-1)!.push(point);
      else if (pieces.at(-1)!.length) pieces.push([]);
    }
  }
  return [...pieces.filter(({ length }) => length > 1), ...trace(marca.logo.e)].map((points) =>
    points.map(({ x, y }) => new Vector3((x - 128) / 520, 0.35 - (y - 105) / 520, 0.027)),
  );
}

/** Notebook aberto, com a tampa para quem visita. Tem 1 de largura e a base na origem. */
function makeLaptop(): Group {
  const group = new Group();
  part(group, slab(1, 0.06, 0.66, 0.03), '#d9e2f7');
  const lid = new Group();
  lid.position.set(0, 0.03, 0.31);
  lid.rotation.x = 0.22;
  part(lid, slab(1, 0.68, 0.05, 0.025), PAPER, [0, 0.34, 0]);
  for (const points of monogram()) stroke(lid, points, 0.016, '#3f7bff');
  group.add(lid);
  return group;
}

/** Headset: arco por cima do cabelo, conchas nas orelhas e microfone. */
function makeHeadset(): Group {
  const { ear, earY, top } = HEAD;
  const group = new Group();
  const high = top - earY;
  const half: [number, number][] = [
    [ear + 0.01, 0.06],
    [ear + 0.03, 0.2],
    [ear + 0.04, 0.34],
    [ear - 0.02, high - 0.14],
    [ear * 0.56, high - 0.035],
  ];
  const arc = [
    ...half.map(([x, y]) => new Vector3(-x, y, 0)),
    new Vector3(0, high, 0),
    ...half.toReversed().map(([x, y]) => new Vector3(x, y, 0)),
  ];
  stroke(group, arc, 0.03, INK);
  for (const side of [-1, 1]) {
    const turned = (geometry: BufferGeometry, color: string, x: number) =>
      (part(group, geometry, color, [side * x, 0, 0]).rotation.z = Math.PI / 2);
    turned(new CylinderGeometry(0.085, 0.095, 0.07, 32), INK, ear + 0.005);
    turned(new CylinderGeometry(0.045, 0.045, 0.085, 24), CORAL, ear + 0.012);
    const pad = new TorusGeometry(0.065, 0.032, 12, 32);
    part(group, pad, CORAL, [side * (ear - 0.025), 0, 0]).rotation.y = Math.PI / 2;
  }
  const boom = [
    [-ear, -0.06, 0.03],
    [-ear + 0.02, -0.17, 0.16],
    [-ear * 0.72, -0.21, 0.31],
    [-ear * 0.38, -0.2, 0.38],
  ].map(([x, y, z]) => new Vector3(x, y, z));
  stroke(group, boom, 0.012, INK);
  const mic = new CapsuleGeometry(0.028, 0.04, 6, 16);
  part(group, mic, CORAL, [-ear * 0.36, -0.2, 0.385]).rotation.z = Math.PI / 2;
  return group;
}

/** Caixa, headset e notebook: um de cada vez, o novo só chega quando o anterior já está saindo. */
export class Trajetoria {
  private readonly objects: Record<Fase, Object3D> = {
    caixa: makeBox(),
    headset: makeHeadset(),
    notebook: makeLaptop(),
  };
  private readonly springs: Record<Fase, Mola> = {
    caixa: { at: 0, speed: 0 },
    headset: { at: 0, speed: 0 },
    notebook: { at: 0, speed: 0 },
  };

  constructor(boneco: Boneco) {
    const { caixa, headset, notebook } = this.objects;
    boneco.carry(caixa, notebook);
    boneco.wear(headset);
    for (const object of Object.values(this.objects)) object.visible = false;
  }

  /** Devolve verdadeiro enquanto algum objeto ainda se mexe. */
  update(wanted: Fase | null, beside: boolean, seconds: number): boolean {
    let moving = false;
    for (const name of ['caixa', 'headset', 'notebook'] as const) {
      const others = Object.entries(this.springs).some(([other, { at }]) => {
        return other !== name && at > 0.5;
      });
      const target = wanted === name && !others ? 1 : 0;
      const mola = (this.springs[name] = spring(this.springs[name], target, seconds));
      moving ||= mola.at !== target || mola.speed !== 0 || (wanted === name && !target);
      const object = this.objects[name];
      object.visible = mola.at > 0.01;
      const gone = 1 - mola.at;
      if (name === 'headset') {
        // Desce sobre a cabeça e sai por cima.
        object.position.set(0, HEAD.earY + 1.05 * gone, 0);
        object.scale.setScalar(Math.max(0.001, Math.min(1, mola.at * 4)));
      } else {
        const { at, scale, turn } = PLACES[name][beside ? 'beside' : 'hands'];
        // Sobe de fora da tela, com um leve giro que se desfaz.
        object.position.set(at[0], at[1] - 0.95 * gone, at[2]);
        object.rotation.set(0.5 * gone, turn, 0);
        object.scale.setScalar(scale);
      }
    }
    return moving;
  }

  /** Com algo nas mãos, onde elas ficam. No celular o objeto está ao lado, e os braços, soltos. */
  pose(boneco: Boneco): Hugging | null {
    const { caixa, notebook } = this.springs;
    const held = caixa.at > notebook.at ? 'caixa' : 'notebook';
    if (!this.objects[held].visible) return null;
    const hug = Math.min(1, Math.max(0, this.springs[held].at * 1.3 - 0.2));
    const { x, y, z } = this.objects[held].position;
    const { grip } = PLACES[held];
    const side = (way: number) => boneco.spot(x + way * grip.x, y + grip.y, z + grip.z);
    return { turn: 0, roll: 0, hug, hands: [side(-1), side(1)], grip: 0.8, shut: 0, blush: 0 };
  }

  /** Quanto há de objeto em cena ao lado dele, para a seta subir. */
  get stacked(): number {
    const { caixa, notebook } = this.springs;
    return Math.min(1, Math.max(caixa.at, notebook.at));
  }

  /** Há um objeto chegando às mãos ou ao lado dele: vale uma olhada. */
  get arriving(): boolean {
    const { caixa, notebook } = this.springs;
    return Math.max(caixa.speed, notebook.speed) > 0.4;
  }

  dispose(): void {
    for (const object of Object.values(this.objects))
      object.traverse((child) => {
        if (!(child instanceof Mesh)) return;
        (child.geometry as BufferGeometry).dispose();
        (child.material as MeshPhysicalMaterial).dispose();
      });
  }
}
