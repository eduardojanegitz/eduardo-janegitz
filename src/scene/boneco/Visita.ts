import {
  Bone,
  BufferAttribute,
  ExtrudeGeometry,
  Group,
  Mesh,
  MeshPhysicalMaterial,
  Shape,
  Skeleton,
  SkinnedMesh,
  SRGBColorSpace,
  Vector3,
  type BufferGeometry,
  type Texture,
} from 'three';
import { KISS, type Moment } from './abraco';
import { embrace, type Limb } from './alcance';
import { loadBody } from './malha';
import { blinkAt, smooth } from './ritmo';
import { createVisitFace, visitMaterial } from './rostoVisita';

const NECK = new Vector3(0, 0.28, 0.06);
const SHOULDER: [number, number, number] = [0.155, 0.175, 0.07];
const ELBOW: [number, number, number] = [0.29, -0.02, 0.07];
const PALM: [number, number, number] = [0.45, -0.26, 0.08];
const HEARTS = 6;

/** Quem chega quando alguém digita a palavra. */
export class Visita {
  readonly group = new Group();
  readonly hearts = new Group();
  private readonly face = createVisitFace();
  private readonly root = new Bone();
  private readonly head = new Bone();
  private readonly hair = new Bone();
  private readonly limbs: Limb[];
  private readonly arms: { upper: Bone; fore: Bone }[];
  private readonly skeleton: Skeleton;
  private readonly material: MeshPhysicalMaterial;
  private readonly shape = heartShape();
  /** A mesma massinha coral das peças da janela. */
  private readonly clay = new MeshPhysicalMaterial({
    color: '#ff6f61',
    roughness: 0.42,
    clearcoat: 0.25,
  });
  /** O cabelo chega depois do corpo e balança. */
  private readonly sway = { x: 0, speed: 0, from: 0 };

  private constructor(
    private readonly geometry: BufferGeometry,
    private readonly textures: { color: Texture; relief: Texture },
  ) {
    this.material = visitMaterial(textures.color, textures.relief, this.face);
    this.head.position.copy(NECK);
    this.hair.position.set(0, 0.36, -0.08);
    this.head.add(this.hair);
    this.limbs = [-1, 1].map((side) => {
      const at = ([x, y, z]: [number, number, number]) => new Vector3(side * x, y, z);
      return { shoulder: at(SHOULDER), elbow: at(ELBOW), palm: at(PALM) };
    });
    this.arms = this.limbs.map(({ shoulder, elbow }) => {
      const [upper, fore] = [new Bone(), new Bone()];
      upper.position.copy(shoulder);
      fore.position.copy(elbow).sub(shoulder);
      upper.add(fore);
      return { upper, fore };
    });
    this.root.add(this.head, ...this.arms.map(({ upper }) => upper));
    addWeights(geometry);
    const mesh = new SkinnedMesh(geometry, this.material);
    mesh.castShadow = true;
    mesh.receiveShadow = true;
    mesh.frustumCulled = false;
    mesh.add(this.root);
    this.root.updateMatrixWorld(true);
    this.skeleton = new Skeleton([
      this.root,
      this.head,
      ...this.arms.flatMap(({ upper, fore }) => [upper, fore]),
      this.hair,
    ]);
    mesh.bind(this.skeleton);
    this.group.add(mesh);
    for (let i = 0; i < HEARTS; i++) {
      const heart = new Mesh(this.shape, this.clay);
      heart.visible = false;
      this.hearts.add(heart);
    }
  }

  static async load(texture: (url: string) => Promise<Texture>): Promise<Visita> {
    const [body, color, relief] = await Promise.all([
      loadBody('/media/visita.bin'),
      texture('/media/visita-cor.webp'),
      texture('/media/visita-relevo.webp'),
    ]);
    color.colorSpace = SRGBColorSpace;
    return new Visita(body, { color, relief });
  }

  /** Um ponto do corpo dela, na cena. */
  spot(x: number, y: number, z: number): Vector3 {
    return this.root.localToWorld(new Vector3(x, y, z));
  }

  /** `hands` são os pontos da cena que cada mão procura no abraço. */
  update(now: Moment, t: number, hands: [Vector3, Vector3], seconds: number): void {
    const { root, head, hair, face, sway } = this;
    const { hug, tuck, kiss, shut, wave, hop } = now;
    const rock = Math.sin((t - 2.4) * 2.6) * hug * (1 - kiss);
    root.rotation.set(0.05 * hug, 0, -0.05 * hug + rock * 0.035 + Math.sin(t * 8) * hop * 0.05);
    // No abraço aninha a cabeça, com o rosto meio virado para quem vê; no beijo, para ele.
    const front = smooth(6, 6.5, t) * (1 - smooth(7.3, 7.9, t));
    head.rotation.set(
      -0.04 * kiss,
      -0.9 * tuck + 0.25 * kiss - 0.25 * front,
      -0.1 * tuck - 0.03 * kiss + 0.1 * wave.her,
      'YXZ',
    );

    // Mola simples: o cabelo reage à velocidade do corpo.
    const { position, rotation, scale } = this.group;
    const x = position.x / (scale.x || 1) + rotation.y * 0.3;
    const pace = seconds ? (x - sway.from) / seconds : 0;
    sway.from = x;
    if (seconds) {
      sway.speed += (-sway.x * 90 - sway.speed * 9 - pace * 5) * seconds;
      sway.x = Math.max(-0.3, Math.min(0.3, sway.x + sway.speed * seconds));
    }
    hair.rotation.set(Math.abs(sway.x) * 0.25 + hop * 0.04, 0, -sway.x - rock * 0.03);

    face.uAbre.value = Math.min(1 - shut.her, blinkAt((t + 1.1) % 3.1));
    face.uSorriso.value = Math.max(0.35, hug, front) * (1 - kiss);
    face.uBeijo.value = kiss;
    face.uOlhar.value = [0.004 * hug, 0];

    root.updateWorldMatrix(true, false);
    this.arms.forEach((arm, i) => {
      const side = i ? 1 : -1;
      const limb = this.limbs[i];
      const hand = hands[i];
      if (!limb || !hand) return;
      // Solto: braços perto do corpo, balançando com o passo; o de fora acena na saída.
      const hello = i ? 0 : wave.her;
      const swing = Math.sin(t * 8 + (i ? 0 : Math.PI)) * hop * 0.2;
      arm.upper.rotation.set(swing, 0, side * (-0.3 + 1.05 * hello));
      arm.fore.rotation.set(0, 0, side * (0.12 + (1.35 + Math.sin(t * 9.5) * 0.28) * hello));
      const pole = i ? new Vector3(1, -0.8, 0) : new Vector3(-0.3, -1, 0);
      embrace(arm, limb, root.worldToLocal(hand.clone()), pole, i ? 0 : 1.6, hug);
    });
  }

  /** Corações saem da bochecha no instante do beijo, sobem e somem. */
  float(origin: Vector3, t: number, scale: number): void {
    this.hearts.children.forEach((heart, i) => {
      const age = t - KISS - i * 0.11;
      const life = 1.9 + (i % 3) * 0.25;
      heart.visible = age > 0 && age < life;
      if (!heart.visible) return;
      const rise = 1 - Math.exp(-age * 1.6);
      const angle = (i / (HEARTS - 1) - 0.5) * 2.3;
      heart.position.set(
        origin.x + (Math.sin(angle) * rise * 0.55 + Math.sin(age * 3 + i) * 0.03) * scale,
        origin.y + (0.22 + rise * (0.62 + (i % 2) * 0.2)) * scale,
        origin.z + (0.28 + (i % 3) * 0.05) * scale,
      );
      const pop = smooth(0, 0.22, age) * (1 + 0.35 * Math.sin(Math.min(1, age / 0.35) * Math.PI));
      const fade = 1 - smooth(life - 0.5, life, age);
      heart.scale.setScalar(scale * (0.05 + (i % 3) * 0.015) * pop * fade);
      heart.rotation.set(0, Math.sin(age * 2.4 + i) * 0.5, -angle * 0.35);
    });
  }

  dispose(): void {
    this.geometry.dispose();
    this.material.dispose();
    this.skeleton.dispose();
    this.shape.dispose();
    this.clay.dispose();
    this.textures.color.dispose();
    this.textures.relief.dispose();
  }
}

function heartShape(): ExtrudeGeometry {
  const shape = new Shape();
  shape.moveTo(0, -0.95);
  shape.bezierCurveTo(-0.35, -0.6, -1.05, -0.2, -1.05, 0.35);
  shape.bezierCurveTo(-1.05, 0.95, -0.3, 1.05, 0, 0.5);
  shape.bezierCurveTo(0.3, 1.05, 1.05, 0.95, 1.05, 0.35);
  shape.bezierCurveTo(1.05, -0.2, 0.35, -0.6, 0, -0.95);
  const geometry = new ExtrudeGeometry(shape, {
    depth: 0.3,
    bevelThickness: 0.28,
    bevelSize: 0.22,
    bevelSegments: 6,
    curveSegments: 14,
  });
  geometry.center();
  return geometry;
}

/** Marcas do arquivo (cabeça, braço, antebraço, ponta de cabelo) viram ossos e pesos. */
function addWeights(geometry: BufferGeometry): void {
  const marks = geometry.getAttribute('marca');
  const position = geometry.getAttribute('position');
  const bones = new Uint8Array(marks.count * 4);
  const weights = new Float32Array(marks.count * 4);
  for (let i = 0; i < marks.count; i++) {
    const [head, arm, fore, loose] = [marks.getX(i), marks.getY(i), marks.getZ(i), marks.getW(i)];
    const upper = position.getX(i) > 0 ? 4 : 2;
    if (loose > 0.01) {
      bones.set([0, 1, 6, 0], i * 4);
      weights.set([Math.max(0, 1 - head), Math.max(0, head - loose), loose, 0], i * 4);
    } else {
      bones.set([0, 1, upper, upper + 1], i * 4);
      weights.set([Math.max(0, 1 - head - arm), head, Math.max(0, arm - fore), fore], i * 4);
    }
  }
  geometry.setAttribute('skinIndex', new BufferAttribute(bones, 4));
  geometry.setAttribute('skinWeight', new BufferAttribute(weights, 4));
}
