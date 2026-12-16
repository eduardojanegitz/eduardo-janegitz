import {
  BackSide,
  BoxGeometry,
  Color,
  Mesh,
  MeshBasicMaterial,
  PMREMGenerator,
  Scene,
  type Texture,
  type WebGLRenderer,
} from 'three';

/** A luz da frente, a de trás e a do ambiente. À noite, só a luminária atrás dele está acesa. */
export const LAMPS: Record<
  'dia' | 'noite',
  { key: [string, number]; rim: [string, number]; ambient: number }
> = {
  dia: { key: ['#fff4ea', 1.7], rim: ['#c4d6ff', 1.5], ambient: 0.85 },
  noite: { key: ['#ffcf96', 1.5], rim: ['#ffb566', 3.4], ambient: 0.42 },
};

/** Luz de estúdio: caixas grandes e macias, desenhadas uma vez num mapa de ambiente. */
export function studio(renderer: WebGLRenderer): Texture {
  const scene = new Scene();
  const box = new BoxGeometry();
  const panel = (color: string, power: number, at: number[], size: number[]) => {
    const material = new MeshBasicMaterial({ color: new Color(color).multiplyScalar(power) });
    const mesh = new Mesh(box, material);
    mesh.position.fromArray(at);
    mesh.scale.fromArray(size);
    mesh.lookAt(0, 0, 0);
    scene.add(mesh);
  };
  const room = new Mesh(box, new MeshBasicMaterial({ color: '#8f8aa6', side: BackSide }));
  room.scale.setScalar(20);
  scene.add(room);
  panel('#fff6ec', 9, [-5, 6, 6], [5, 5, 0.1]);
  panel('#efeaff', 2.4, [7, 2, 4], [5, 7, 0.1]);
  panel('#ffd9c2', 5, [4, 5, -7], [6, 3, 0.1]);
  panel('#ffffff', 3, [0, 9, 0], [7, 7, 0.1]);
  const generator = new PMREMGenerator(renderer);
  const { texture } = generator.fromScene(scene, 0.03);
  generator.dispose();
  scene.traverse((object) => {
    if (object instanceof Mesh) (object.material as MeshBasicMaterial).dispose();
  });
  box.dispose();
  return texture;
}
