import { CapsuleGeometry, Group, Mesh, MeshBasicMaterial, type Vector3 } from 'three';

const COLORS = ['#f4f7ff', '#ff8f6b', '#0b1230'];
const RAYS = 9;
const LENGTH = 0.42;

/** Os risquinhos da batida, abrindo em volta da mão. */
export class Estalo {
  readonly group = new Group();
  private readonly geometry = new CapsuleGeometry(0.028, 0.13, 4, 10);
  private readonly materials = COLORS.map((color) => new MeshBasicMaterial({ color }));
  private since = LENGTH;

  constructor() {
    for (let i = 0; i < RAYS; i++) {
      const ray = new Mesh(this.geometry, this.materials[i % COLORS.length]);
      ray.rotation.z = (i / RAYS) * Math.PI * 2;
      this.group.add(ray);
    }
    this.group.visible = false;
  }

  at(point: Vector3): void {
    this.group.position.copy(point);
    this.since = 0;
  }

  update(seconds: number): boolean {
    this.since += seconds;
    const t = Math.min(1, this.since / LENGTH);
    this.group.visible = t < 1;
    const out = 1 - (1 - t) ** 3;
    this.group.children.forEach((ray, i) => {
      const angle = (i / RAYS) * Math.PI * 2;
      const far = 0.2 + out * (i % 2 ? 0.34 : 0.46);
      ray.position.set(-Math.sin(angle) * far, Math.cos(angle) * far, 0);
      ray.scale.set(1 - t * 0.5, Math.max(0.05, 1 - t ** 2), 1);
    });
    return t < 1;
  }

  dispose(): void {
    this.geometry.dispose();
    this.materials.forEach((material) => material.dispose());
  }
}
