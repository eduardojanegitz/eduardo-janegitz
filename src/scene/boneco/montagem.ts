import {
  type BufferAttribute,
  Group,
  Mesh,
  MeshPhysicalMaterial,
  SphereGeometry,
  Vector3,
  type BufferGeometry,
  type Material,
} from 'three';
import { RoundedBoxGeometry } from 'three/examples/jsm/geometries/RoundedBoxGeometry.js';
import { approach, smooth } from './ritmo';
import { push, staysPlaced, type Point } from './encontro';
import { between, blend, edge, fromInset, type Fraction } from './painel';

type Triple = [number, number, number];
interface Place {
  at: Triple;
  scale: number;
}
interface Design {
  size: [number, number];
  /** Onde fica solta, no computador e no celular em pé. */
  loose: [Place, Place];
  turn: Triple;
  /** Lugar dentro da janela. */
  slot: Triple;
  /** Lugar na janela em HTML: os mesmos recuos de `Janela.module.css`. */
  site: Fraction;
}
/** Placa de cantos redondos que muda de tamanho sem esticar os cantos. */
interface Panel {
  mesh: Mesh;
  resize: (width: number, height: number, radius: number) => void;
}
interface Piece extends Design {
  group: Group;
  hollow: Panel;
  placed: boolean;
  shift: Point;
  /** Ajusta o desenho da peça ao tamanho dela. `detail` vai a 0 quando o texto do site assume. */
  fit: (width: number, height: number, radius: number, detail: number) => void;
}

const MIST = '#d9e2f7';
const INK = '#0b1230';
const BLUE = '#3f7bff';
const HOLLOW = '#b9c6e6';
const WINDOW: [Place, Place] = [
  { at: [-2.3, -1.06, -0.2], scale: 1 },
  { at: [-0.56, -1.84, 0.85], scale: 0.56 },
];
/** Retângulo que a janela ocupa quando vira o site, na cena. */
export interface Area extends Point {
  width: number;
  height: number;
  /** Quanto mede, na cena, um pixel da página. */
  pixel: number;
}
/** Espessura da janela quando ela vira o site: quase plana, como o HTML. */
const FLAT = 0.12;
const WINDOW_SIZE: [number, number] = [2, 2.1];
/** Um lugar para a janela pequena que não é o da abertura: as mãos do boneco. */
export interface Hold {
  at: Triple;
  scale: number;
}

/** Peças de interface soltas e a janela onde quem visita as encaixa. */
export class Montagem {
  readonly group = new Group();
  private readonly frame = new Group();
  private readonly pieces: Piece[] = [];
  private held: { piece: Piece; grip: Point; start: Point; moved: boolean } | null = null;
  private narrow = false;
  /** Cantos das peças na janela em HTML, em pixels: clamp(16px, 2vw, 30px). */
  round = 30;
  private hop = 0;
  private fitted = '';
  /** 0 com a luz da cena, 1 com a cor lisa do site. */
  private readonly flatness = { value: 0 };
  private readonly fitFrame: (width: number, height: number, grow: number, pixel: number) => void;

  constructor() {
    const part = (parent: Group, geometry: BufferGeometry, color: string, at: Triple) => {
      const material = new MeshPhysicalMaterial({ color, roughness: 0.42, clearcoat: 0.35 });
      const mesh = new Mesh(geometry, material);
      mesh.position.set(...at);
      mesh.castShadow = mesh.receiveShadow = true;
      // No fim da rolagem, a cor exata do site entra por cima da luz da cena.
      material.onBeforeCompile = (shader) => {
        Object.assign(shader.uniforms, {
          site: { value: material.color },
          flatness: this.flatness,
        });
        shader.fragmentShader = shader.fragmentShader
          .replace('void main() {', 'uniform vec3 site; uniform float flatness; void main() {')
          .replace(
            '#include <colorspace_fragment>',
            `gl_FragColor.rgb = mix(gl_FragColor.rgb, site, flatness);
            #include <colorspace_fragment>`,
          );
      };
      parent.add(mesh);
      return mesh;
    };
    const panel = (
      parent: Group,
      [w, h, d, r]: [number, number, number, number],
      color: string,
      at: Triple,
    ): Panel => {
      const geometry = new RoundedBoxGeometry(w, h, d, 6, r);
      const mesh = part(parent, geometry, color, at);
      mesh.frustumCulled = false;
      const { position, normal } = geometry.attributes as Record<string, BufferAttribute>;
      const side = position!.clone();
      return {
        mesh,
        resize: (width, height, radius) => {
          for (let i = 0; i < side.count; i++)
            position!.setXY(
              i,
              edge(side.getX(i), normal!.getX(i), width, radius),
              edge(side.getY(i), normal!.getY(i), height, radius),
            );
          position!.needsUpdate = true;
        },
      };
    };
    const ball = (radius: number) => new SphereGeometry(radius, 28, 20);
    const piece = (design: Design, draw: (group: Group) => Piece['fit']) => {
      const group = new Group();
      const [w, h] = design.size;
      const [x, y] = design.slot;
      // A cavidade mostra, pela forma, que peça vai ali.
      const hollow = panel(this.frame, [w + 0.06, h + 0.06, 0.04, 0.02], HOLLOW, [x, y, 0.1]);
      this.group.add(group);
      const shift = { x: 0, y: 0 };
      this.pieces.push({ ...design, group, hollow, placed: false, shift, fit: draw(group) });
    };

    this.group.add(this.frame);
    const [W, H] = WINDOW_SIZE;
    const base = panel(this.frame, [W, H, 0.2, 0.1], '#f4f7ff', [0, 0, 0]);
    const dots = [0, 1, 2].map((i) =>
      part(this.frame, ball(0.035), INK, [-0.82 + i * 0.12, 0.92, 0.1]),
    );
    const lines = [
      {
        width: 0.95,
        y: -0.28,
        panel: panel(this.frame, [0.95, 0.09, 0.05, 0.025], INK, [0, 0, 0.1]),
      },
      {
        width: 0.62,
        y: -0.46,
        panel: panel(this.frame, [0.62, 0.09, 0.05, 0.025], '#a9b8de', [0, 0, 0.1]),
      },
    ];
    this.fitFrame = (width, height, grow, pixel) => {
      const phone = this.narrow;
      base.resize(width, height, between(0.1, (phone ? 26 : 34) * pixel, grow));
      // As bolinhas terminam exatamente sobre as da janela em HTML.
      dots.forEach((dot, i) => {
        const x = (phone ? 28 : 32) + i * 20;
        dot.position.x = between(0.18 + i * 0.12, x * pixel, grow) - width / 2;
        dot.position.y = height / 2 - between(0.13, (phone ? 20 : 24) * pixel, grow);
        dot.scale.setScalar(between(1, (6 * pixel) / 0.035, grow));
      });
      // No fim, as linhas dão lugar à frase.
      const detail = 1 - smooth(0.8, 1, grow);
      for (const line of lines) {
        const long = (line.width / W) * width;
        const left = between(-0.835 / W, 0.075 - 0.5, grow) * width;
        line.panel.resize(long, 0.09, 0.025);
        line.panel.mesh.position.set(left + (long * detail) / 2, (line.y / H) * height, 0.1);
        line.panel.mesh.scale.setScalar(Math.max(0.001, detail));
      }
    };

    piece(
      {
        size: [1.66, 0.82],
        loose: [
          { at: [2.52, -0.22, -0.1], scale: 0.95 },
          { at: [0.62, -1.45, 0.7], scale: 0.56 },
        ],
        turn: [0, -0.3, 0.1],
        slot: [0, 0.38, 0.17],
        site: fromInset(0.11, 0.075, 0.48, 0.075),
      },
      (group) => {
        const back = panel(group, [1.66, 0.82, 0.14, 0.07], BLUE, [0, 0, 0]);
        const sun = part(group, ball(0.11), MIST, [0.48, 0.17, 0.06]);
        const hill = part(
          group,
          new RoundedBoxGeometry(0.4, 0.4, 0.06, 6, 0.03),
          INK,
          [0, 0, 0.07],
        );
        hill.rotation.z = Math.PI / 4;
        // Cobre a metade de baixo do losango, que vira uma montanha.
        const ground = panel(group, [1.64, 0.3, 0.14, 0.07], BLUE, [0, 0, 0.05]);
        return (width, height, radius, detail) => {
          const [kx, ky] = [width / 1.66, height / 0.82];
          const small = Math.max(0.001, detail);
          back.resize(width, height, radius);
          sun.position.set(0.48 * kx, 0.17 * ky, 0.06);
          sun.scale.setScalar(small);
          hill.position.set(-0.24 * kx, -0.1 * ky, 0.07);
          hill.scale.setScalar(Math.min(kx, ky) * small);
          ground.resize(width - 0.02, 0.3 * ky, radius);
          ground.mesh.position.set(0, -0.25 * ky, between(-0.02, 0.05, detail));
        };
      },
    );
    piece(
      {
        size: [0.66, 0.34],
        loose: [
          { at: [2.72, -1.06, 0.1], scale: 1.4 },
          { at: [0.38, -1.9, 0.95], scale: 0.72 },
        ],
        turn: [0.05, -0.35, -0.1],
        slot: [0.55, -0.31, 0.17],
        site: fromInset(0.564, 0.06, 0.274, 0.61),
      },
      (group) => {
        const back = panel(group, [0.66, 0.34, 0.2, 0.1], '#ff8f6b', [0, 0, 0]);
        const knob = part(group, ball(0.13), '#ffffff', [0.15, 0, 0.09]);
        return (width, height, radius, detail) => {
          back.resize(width, height, radius);
          knob.position.x = width / 2 - 0.18;
          knob.scale.setScalar(Math.max(0.001, detail));
        };
      },
    );
    piece(
      {
        size: [0.98, 0.34],
        loose: [
          { at: [1.95, -1.6, 0.3], scale: 1.15 },
          { at: [0.62, -2.28, 0.9], scale: 0.66 },
        ],
        turn: [0.05, -0.25, 0.09],
        slot: [-0.35, -0.79, 0.17],
        site: fromInset(0.795, 0.43, 0.043, 0.075),
      },
      (group) => {
        const back = panel(group, [0.98, 0.34, 0.2, 0.1], INK, [0, 0, 0]);
        const label = panel(group, [0.5, 0.07, 0.03, 0.015], MIST, [0, 0, 0.11]);
        return (width, height, radius, detail) => {
          back.resize(width, height, radius);
          label.resize((0.5 / 0.98) * width, 0.07, 0.015);
          label.mesh.scale.setScalar(Math.max(0.001, detail));
        };
      },
    );
    piece(
      {
        size: [0.62, 0.36],
        loose: [
          { at: [2.86, -1.78, 0.2], scale: 1.3 },
          { at: [0.92, -1.9, 0.75], scale: 0.66 },
        ],
        turn: [0.1, -0.3, -0.06],
        slot: [0.57, -0.79, 0.17],
        site: fromInset(0.795, 0.06, 0.043, 0.61),
      },
      (group) => {
        const back = panel(group, [0.62, 0.36, 0.2, 0.1], MIST, [0, 0, 0]);
        const dots = [-0.15, 0, 0.15].map((x) => part(group, ball(0.045), INK, [x, 0, 0.1]));
        return (width, height, radius, detail) => {
          back.resize(width, height, radius);
          for (const dot of dots) dot.scale.setScalar(Math.max(0.001, detail));
        };
      },
    );
  }

  get count(): number {
    return this.pieces.filter(({ placed }) => placed).length;
  }
  get complete(): boolean {
    return this.count === this.pieces.length;
  }
  get holding(): boolean {
    return this.held !== null;
  }

  /** Índice da peça sob o ponteiro. `find` leva o ponteiro a um plano da cena. */
  hit(find: (z: number) => Point): number {
    const slack = this.narrow ? 0.08 : 0.05;
    const [touched] = this.pieces
      .filter(({ group: { position, scale }, size }) => {
        const p = find(position.z);
        return (
          Math.abs(p.x - position.x) < (size[0] / 2) * scale.x + slack &&
          Math.abs(p.y - position.y) < (size[1] / 2) * scale.x + slack
        );
      })
      .sort((a, b) => b.group.position.z - a.group.position.z);
    return touched ? this.pieces.indexOf(touched) : -1;
  }

  /** Segura a peça sob o ponteiro. */
  grab(find: (z: number) => Point): boolean {
    const touched = this.pieces[this.hit(find)];
    if (!touched) return false;
    const { x, y, z } = touched.group.position;
    const p = find(z);
    const start = find(1);
    this.held = { piece: touched, grip: { x: x - p.x, y: y - p.y }, start, moved: false };
    return true;
  }

  /** Solta a peça. Devolve verdadeiro se ela acabou de entrar na janela. */
  release(cursor: Point, cancelled = false): boolean {
    if (!this.held) return false;
    const { piece, moved } = this.held;
    this.held = null;
    const before = piece.placed;
    if (!cancelled) piece.placed = staysPlaced(before, moved, this.covers(cursor, 0.4));
    const landed = piece.placed && !before;
    if (landed && this.complete) this.hop = 1;
    return landed;
  }

  /** Para teclado: encaixa a próxima peça. */
  placeNext(): void {
    const next = this.pieces.find(({ placed }) => !placed);
    if (next) next.placed = true;
    if (this.complete) this.hop = 1;
  }

  update(
    find: ((z: number) => Point) | null,
    cursor: Point | null,
    narrow: boolean,
    progress: number,
    area: Area | null,
    seconds: number,
    hold: Hold | null = null,
  ): boolean {
    // Sem tempo decorrido (chegada ou troca de tamanho), tudo já nasce no lugar.
    const jump = narrow !== this.narrow || seconds === 0;
    this.narrow = narrow;
    let moving = false;
    const ease = (from: number, to: number, speed: number) => {
      const next = jump ? to : approach(from, to, speed, seconds);
      moving ||= Math.abs(next - to) > 0.002;
      return next;
    };

    this.hop = ease(this.hop, 0, 3);
    const bounce = Math.sin(this.hop * Math.PI * 2) * this.hop;
    const { at, scale } = hold ?? this.place;
    // Com a rolagem, a janela cresce até o retângulo da janela em HTML.
    const grow = area ? smooth(0.42, 0.98, progress) : 0;
    const to = (from: number, end: number | null | undefined) => between(from, end ?? from, grow);
    const [W, H] = WINDOW_SIZE;
    // Uma escala só para largura e altura: o que é redondo continua redondo.
    const zoom = to(scale, area && Math.min(area.width / W, area.height / H));
    const depth = to(scale, FLAT);
    const width = to(W * scale, area?.width) / zoom;
    const height = to(H * scale, area?.height) / zoom;
    this.frame.position.set(
      to(at[0], area?.x),
      to(at[1], area?.y) + bounce * 0.12,
      // No celular e na despedida ela passa na frente do boneco, e só recua quando ele já saiu.
      between(
        at[2],
        0.05 - 0.1 * FLAT,
        (narrow || hold) && area ? smooth(0.78, 0.98, progress) : grow,
      ),
    );
    this.frame.rotation.set(
      0,
      (hold ? 0 : narrow ? 0.08 : 0.2) * (1 - grow),
      (-0.035 + bounce * 0.05) * (1 - grow),
    );
    this.frame.scale.set(zoom, zoom, depth);
    const slots = this.pieces.map(({ size, slot, site }) =>
      blend(
        { x: slot[0] / W, y: slot[1] / H, width: size[0] / W, height: size[1] / H },
        site,
        grow,
      ),
    );
    this.fit(slots, width, height, grow, (area?.pixel ?? 0) / zoom);
    this.frame.updateMatrix();

    this.pieces.forEach((piece, i) => {
      const { group, loose, turn, slot, shift, placed } = piece;
      const held = this.held?.piece === piece ? this.held : null;
      const home = loose[narrow ? 1 : 0];
      const target = group.position.clone();
      const size = new Vector3().setScalar(home.scale);
      let angle = turn;
      let speed = 9;
      if (held && find) {
        const p = find(1);
        held.moved ||= Math.hypot(p.x - held.start.x, p.y - held.start.y) > 0.12;
        target.set(p.x + held.grip.x, p.y + held.grip.y, 1);
        angle = [0, 0, turn[2] * 0.4];
        speed = 24;
      } else if (placed || hold || progress > 0.05 + i * 0.08) {
        // Quem só rola a página vê as peças se encaixarem sozinhas.
        const at = slots[i]!;
        target.set(at.x * width, at.y * height, slot[2]).applyMatrix4(this.frame.matrix);
        size.copy(this.frame.scale);
        // Nas mãos, a janela se move com a rolagem, e as peças não podem ficar para trás.
        speed = hold ? 170 : 9 + grow * 160;
        const { x, y, z } = this.frame.rotation;
        angle = [x, y, z];
      } else {
        const [x, y, z] = home.at;
        const force = cursor && !this.held ? push({ x, y }, cursor, 1.1) : { x: 0, y: 0 };
        shift.x = ease(shift.x, force.x * 0.4, 7);
        shift.y = ease(shift.y, force.y * 0.4, 7);
        target.set(x + shift.x, y + shift.y, z);
      }
      const turning = hold ? 170 : 9 + grow * 160;
      const { position, rotation } = group;
      position.set(
        ease(position.x, target.x, speed),
        ease(position.y, target.y, speed),
        ease(position.z, target.z, speed * 0.7),
      );
      rotation.set(
        ease(rotation.x, angle[0], turning),
        ease(rotation.y, angle[1], turning),
        ease(rotation.z, angle[2], turning),
      );
      group.scale.set(
        ease(group.scale.x, size.x, speed),
        ease(group.scale.y, size.y, speed),
        ease(group.scale.z, size.z, speed),
      );
    });
    return moving;
  }

  /** Redesenha as placas, só quando o tamanho mudou. */
  private fit(slots: Fraction[], width: number, height: number, grow: number, pixel: number) {
    const key = [width, height, grow, pixel, this.narrow].join();
    if (key === this.fitted) return;
    this.fitted = key;
    this.fitFrame(width, height, grow, pixel);
    const detail = 1 - smooth(0.8, 1, grow);
    this.flatness.value = 1 - detail;
    this.pieces.forEach(({ hollow, fit, size }, i) => {
      const slot = slots[i]!;
      const [w, h] = [slot.width * width, slot.height * height];
      const start = size[0] > 1 ? 0.07 : 0.1;
      fit(w, h, between(start, this.round * pixel, grow), detail);
      // A folga da cavidade some junto com ela.
      const gap = 0.06 * (1 - smooth(0, 0.6, grow)) - 0.02 * smooth(0.3, 0.6, grow);
      hollow.resize(w + gap, h + gap, between(0.02, this.round * pixel, grow));
      hollow.mesh.position.set(slot.x * width, slot.y * height, 0.1);
    });
  }

  dispose(): void {
    this.group.traverse((object) => {
      if (!(object instanceof Mesh)) return;
      const mesh = object as Mesh<BufferGeometry, Material>;
      mesh.geometry.dispose();
      mesh.material.dispose();
    });
  }

  covers(cursor: Point, slack = 0): boolean {
    const { at, scale } = this.place;
    return (
      Math.abs(cursor.x - at[0]) < (WINDOW_SIZE[0] / 2 + slack) * scale &&
      Math.abs(cursor.y - at[1]) < (WINDOW_SIZE[1] / 2 + slack) * scale
    );
  }

  private get place(): Place {
    return WINDOW[this.narrow ? 1 : 0];
  }
}
