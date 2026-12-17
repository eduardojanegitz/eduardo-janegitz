import {
  type Object3D,
  Bone,
  BufferAttribute,
  Group,
  Skeleton,
  SkinnedMesh,
  Vector3,
  type BufferGeometry,
  type MeshPhysicalMaterial,
  type Texture,
} from 'three';
import { embrace, type Limb } from './alcance';
import { approach, blinkAt } from './ritmo';
import { bodyMaterial, createFace } from './face';
import { ACROSS, CLOSED, follow, GRASP, JOINTS } from './mao';

/** O que o palco pede ao boneco em cada quadro. Ângulos em radianos, o resto de 0 a 1. */
export interface Wish {
  yaw: number;
  pitch: number;
  smile: number;
  talk: number;
  laugh: number;
  /** Sorriso aberto e parado, sem o corpo balançar. */
  grin: number;
  surprise: number;
  /** Aceno com o braço direito da tela. */
  wave: number;
  /** Mão erguida para o "toca aqui", e balançando para chamar. */
  palm: number;
  tease: number;
  /** Braços para cima, na comemoração. */
  cheer: number;
  /** O "sim" com a cabeça, em radianos: vai direto, sem amaciar. */
  nod: number;
  /** Balanço do corpo no ritmo da música. */
  groove: number;
  /** Quanto cada braço se abre na direção do cursor. */
  reach: [number, number];
}

/** O que a visita muda nele. Vem pronto a cada quadro, sem suavizar. */
export interface Hugging {
  /** Giro do corpo na direção dela. */
  turn: number;
  /** Inclinação da cabeça para o ombro. */
  roll: number;
  hug: number;
  /** Pontos da cena que cada mão procura. */
  hands: [Vector3 | null, Vector3];
  /** Segurando algo com as duas mãos: quanto cada antebraço gira. Um número só é espelhado. */
  grip?: number | [number, number];
  /** Para onde o cotovelo direito da tela aponta, se não for o de sempre. */
  elbow?: [number, number, number];
  /** A mão direita da tela se fecha em volta do ponto que procura. */
  clasp?: boolean;
  shut: number;
  blush: number;
  /** A boca aberta num bocejo. */
  yawn?: number;
}

const NECK: [number, number, number] = [0, 0.08, -0.04];
const SHOULDER: [number, number, number] = [0.175, -0.04, -0.01];
const ELBOW: [number, number, number] = [0.302, -0.165, -0.01];
const PALM: [number, number, number] = [0.44, -0.31, 0.02];

export class Boneco {
  readonly group = new Group();
  private readonly face = createFace();
  private readonly material: MeshPhysicalMaterial;
  private readonly skeleton: Skeleton;
  private readonly root = new Bone();
  private readonly head = new Bone();
  private readonly arms: { upper: Bone; fore: Bone }[];
  private readonly limbs: Limb[];
  /** O braço direito da tela medido até o meio da mão fechada. */
  private readonly clasp: Limb;
  private readonly fingers = { knuckle: new Bone(), finger: new Bone(), thumb: new Bone() };
  private readonly now = {
    yaw: 0,
    pitch: 0,
    smile: 0,
    talk: 0,
    laugh: 0,
    grin: 0,
    surprise: 0,
    wave: 0,
    palm: 0,
    tease: 0,
    cheer: 0,
    groove: 0,
    left: 0,
    right: 0,
  };
  private readonly look = { yaw: 0, pitch: 0 };
  /** Recuo da mão na batida: uma mola. */
  private readonly hit = { angle: 0, speed: 0 };
  private clock = 0;
  private blinkStart = -1;
  private nextBlink = 2.8;

  constructor(
    private readonly geometry: BufferGeometry,
    private readonly textures: { color: Texture; relief: Texture },
  ) {
    this.material = bodyMaterial(textures.color, textures.relief, this.face);
    this.head.position.set(...NECK);
    this.limbs = [-1, 1].map((side) => {
      const at = ([x, y, z]: [number, number, number]) => new Vector3(side * x, y, z);
      return { shoulder: at(SHOULDER), elbow: at(ELBOW), palm: at(PALM) };
    });
    this.arms = [-1, 1].map((side) => {
      const upper = new Bone();
      const fore = new Bone();
      upper.position.set(side * SHOULDER[0], SHOULDER[1], SHOULDER[2]);
      fore.position.set(side * (ELBOW[0] - SHOULDER[0]), ELBOW[1] - SHOULDER[1], 0);
      upper.add(fore);
      return { upper, fore };
    });
    const right = this.limbs[1]!;
    this.clasp = { ...right, palm: right.elbow.clone().add(GRASP) };
    const { knuckle, finger, thumb } = this.fingers;
    knuckle.position.copy(JOINTS.knuckle);
    finger.position.copy(JOINTS.finger).sub(JOINTS.knuckle);
    thumb.position.copy(JOINTS.thumb);
    knuckle.add(finger);
    this.arms[1]!.fore.add(knuckle, thumb);
    this.root.add(this.head, ...this.arms.map(({ upper }) => upper));
    addWeights(geometry);
    const mesh = new SkinnedMesh(geometry, this.material);
    mesh.castShadow = true;
    mesh.receiveShadow = true;
    mesh.frustumCulled = false;
    mesh.add(this.root);
    this.root.updateMatrixWorld(true);
    const bones = [
      this.root,
      this.head,
      ...this.arms.flatMap(({ upper, fore }) => [upper, fore]),
      knuckle,
      finger,
      thumb,
    ];
    this.skeleton = new Skeleton(bones);
    mesh.bind(this.skeleton);
    this.group.add(mesh);
  }

  /** Prende objetos ao corpo, nas medidas do corpo. */
  carry(...objects: Object3D[]): void {
    this.root.add(...objects);
  }

  /** Prende um objeto à cabeça, nas mesmas medidas. */
  wear(object: Object3D): void {
    const fit = new Group();
    fit.position.set(-NECK[0], -NECK[1], -NECK[2]);
    fit.add(object);
    this.head.add(fit);
  }

  /** Um ponto do corpo dele, na cena. */
  spot(x: number, y: number, z: number): Vector3 {
    return this.root.localToWorld(new Vector3(x, y, z));
  }

  /** A bochecha que recebe o beijo. */
  cheek(): Vector3 {
    return this.head.localToWorld(new Vector3(-0.2 - NECK[0], 0.3 - NECK[1], 0.16 - NECK[2]));
  }

  /** A palma da mão direita da tela, na cena. */
  palm(): Vector3 {
    const { fore } = this.arms[1]!;
    const at = new Vector3(PALM[0] - ELBOW[0], PALM[1] - ELBOW[1], PALM[2] - ELBOW[2]);
    return fore.localToWorld(at);
  }

  /** A mão é jogada para trás pela batida. */
  slap(): void {
    this.hit.speed -= 16;
  }

  blink(): void {
    this.blinkStart = this.clock;
  }

  /** Devolve verdadeiro enquanto ainda há movimento para terminar. */
  update(wish: Wish, seconds: number, hugging?: Hugging): boolean {
    this.clock += seconds;
    const { now, look, face, clock } = this;
    const target = { ...wish, left: wish.reach[0], right: wish.reach[1] };
    let moving = false;
    const speeds: [keyof typeof now, number][] = [
      ['yaw', 5],
      ['pitch', 5],
      ['smile', 7],
      ['talk', 16],
      ['laugh', 11],
      ['grin', 6],
      ['surprise', 11],
      ['wave', 7],
      ['palm', 10],
      ['tease', 6],
      ['cheer', 9],
      ['groove', 6],
      ['left', 5],
      ['right', 5],
    ];
    for (const [key, speed] of speeds) {
      now[key] = approach(now[key], target[key], speed, seconds);
      moving ||= Math.abs(now[key] - target[key]) > 0.002;
    }
    // Os olhos chegam primeiro, depois a cabeça, por último o corpo.
    look.yaw = approach(look.yaw, wish.yaw, 18, seconds);
    look.pitch = approach(look.pitch, wish.pitch, 18, seconds);
    const bounce = Math.sin(clock * 17) * now.laugh;

    // O corpo vai para um lado e a cabeça marca o tempo.
    const sway = Math.sin(clock * 6.2) * now.groove;
    const beat = Math.abs(Math.sin(clock * 6.2)) * now.groove;

    this.head.rotation.set(
      now.pitch * 0.6 +
        bounce * 0.03 -
        now.laugh * 0.09 +
        beat * 0.1 +
        wish.nod -
        now.surprise * 0.07,
      now.yaw * 0.72,
      -now.yaw * 0.12 + now.laugh * 0.05 - sway * 0.1,
      'YXZ',
    );
    this.head.position.y = NECK[1] + bounce * 0.005 + now.surprise * 0.02;
    this.root.rotation.set(0, now.yaw * 0.14, -now.yaw * 0.025 + sway * 0.055);

    const gaze = (total: number, head: number) => (total - head) * 0.05 + total * 0.022;
    face.uOlhar.value = [gaze(look.yaw, now.yaw * 0.72), -gaze(look.pitch, now.pitch * 0.6) * 0.8];
    if (clock > this.nextBlink) {
      this.blinkStart = clock;
      this.nextBlink = clock + 2.6 + Math.random() * 2.8;
    }
    face.uAbre.value = Math.min(blinkAt(clock - this.blinkStart), 1 - now.laugh * 0.5);
    face.uRiso.value = Math.max(now.laugh, now.smile * 0.12, now.grin);
    face.uSorriso.value = now.smile;
    face.uFala.value = Math.max(now.talk, now.laugh * 0.85 + bounce * 0.12, now.grin * 0.8);
    face.uSusto.value = now.surprise;
    face.uCorado.value = hugging?.blush ?? 0;
    const yawn = hugging?.yawn ?? 0;
    face.uBocejo.value = yawn;
    face.uFala.value = Math.max(face.uFala.value * (1 - yawn), yawn * 2.1);
    face.uSusto.value = Math.max(face.uSusto.value, yawn);
    if (hugging) {
      face.uAbre.value = Math.min(face.uAbre.value, 1 - hugging.shut);
      face.uRiso.value = Math.max(
        face.uRiso.value,
        hugging.yawn === undefined ? hugging.shut * 0.7 : 0,
      );
      this.root.rotation.y += hugging.turn;
      this.head.rotation.z += hugging.roll;
    }

    // Em repouso os braços descem; cada um abre ou acena por cima disso.
    const swing = Math.sin(clock * 9.5) * now.wave + Math.sin(clock * 8) * now.tease * 0.6;
    const { hit } = this;
    for (let i = 0; i < 4; i++) {
      hit.speed += (-420 * hit.angle - 17 * hit.speed) * (seconds / 4);
      hit.angle += hit.speed * (seconds / 4);
    }
    moving ||= Math.abs(hit.angle) + Math.abs(hit.speed) > 0.01;
    this.arms.forEach(({ upper, fore }, i) => {
      const side = i ? 1 : -1;
      const open = i ? now.right : now.left;
      const wave = i ? Math.max(now.wave, now.palm) : 0;
      const rest = -0.52 + open * 0.62 + bounce * 0.03 + side * sway * 0.16 + beat * 0.12;
      const lift = rest + (0.62 + bounce * 0.12 - rest) * now.cheer;
      const fold = (0.06 + open * 0.5) * (1 - now.cheer) + 0.75 * now.cheer;
      // Os três eixos, sempre: o abraço gira o braço inteiro, e o que sobrasse entortaria o aceno.
      upper.rotation.set(
        0,
        -side * open * 0.35 * (1 - wave),
        side * (lift * (1 - wave) + 0.42 * wave),
      );
      fore.rotation.set(
        i ? hit.angle : 0,
        -side * 0.25 * (1 - wave),
        side * (fold * (1 - wave) + (1.62 + now.palm * 0.14 + swing * 0.26) * wave),
      );
    });
    const closed = hugging?.clasp ? hugging.hug : 0;
    for (const joint of ['knuckle', 'finger', 'thumb'] as const)
      this.fingers[joint].quaternion.setFromAxisAngle(ACROSS, CLOSED[joint] * closed);
    if (hugging && hugging.hug > 0) {
      this.root.updateWorldMatrix(true, false);
      this.arms.forEach((arm, i) => {
        const limb = i && hugging.clasp ? this.clasp : this.limbs[i];
        const hand = hugging.hands[i];
        if (!limb || !hand) return;
        const { grip, hug } = hugging;
        const side = i ? 1 : -1;
        const pole =
          grip !== undefined
            ? i && hugging.elbow
              ? new Vector3(...hugging.elbow)
              : new Vector3(side, -0.4, -0.4)
            : i
              ? new Vector3(1, 0.5, 0)
              : new Vector3(-1, -0.6, 0.1);
        const twist =
          grip !== undefined ? (Array.isArray(grip) ? grip[i]! : side * grip) : i ? 0.1 : 0;
        embrace(arm, limb, this.root.worldToLocal(hand.clone()), pole, twist, hug);
      });
    }
    return moving || clock - this.blinkStart < 0.25;
  }

  dispose(): void {
    this.geometry.dispose();
    this.material.dispose();
    this.skeleton.dispose();
    this.textures.color.dispose();
    this.textures.relief.dispose();
  }
}

/** Marcas gravadas no arquivo (cabeça, braço, antebraço) viram ossos e pesos. */
function addWeights(geometry: BufferGeometry): void {
  const marks = geometry.getAttribute('marca');
  const position = geometry.getAttribute('position');
  const bones = new Uint8Array(marks.count * 4);
  const weights = new Float32Array(marks.count * 4);
  const at = new Vector3();
  const elbow = new Vector3(...ELBOW);
  for (let i = 0; i < marks.count; i++) {
    const head = marks.getX(i);
    const arm = marks.getY(i);
    const fore = marks.getZ(i);
    const upper = position.getX(i) > 0 ? 4 : 2;
    if (upper === 4 && fore > 0.99) {
      // Na mão não há peso do corpo, da cabeça nem do braço: os lugares servem aos dedos.
      const [knuckle, finger, thumb] = follow(at.fromBufferAttribute(position, i).sub(elbow));
      bones.set([6, 7, 8, 5], i * 4);
      weights.set([knuckle, finger, thumb, 1 - knuckle - finger - thumb], i * 4);
      continue;
    }
    bones.set([0, 1, upper, upper + 1], i * 4);
    weights.set([Math.max(0, 1 - head - arm), head, Math.max(0, arm - fore), fore], i * 4);
  }
  geometry.setAttribute('skinIndex', new BufferAttribute(bones, 4));
  geometry.setAttribute('skinWeight', new BufferAttribute(weights, 4));
}
