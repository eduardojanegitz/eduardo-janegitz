// O que os dois personagens têm em comum: ler o GLB do Meshy, reduzir a malha e
// gravar as texturas. Cada um marca os próprios movimentos no seu script.
import { readFileSync, writeFileSync } from 'node:fs';
import sharp from 'sharp';
import { MeshoptSimplifier } from 'three/examples/jsm/libs/meshopt_simplifier.module.js';

/** Curva suave de 0 a 1 entre `a` e `b`. */
export const step = (a, b, v) => {
  const t = Math.min(1, Math.max(0, (v - a) / (b - a)));
  return t * t * (3 - 2 * t);
};

export function readModel(path) {
  const file = readFileSync(path);
  const size = file.readUInt32LE(12);
  const json = JSON.parse(file.subarray(20, 20 + size).toString());
  const view = (id) => {
    const { byteOffset = 0, byteLength } = json.bufferViews[id];
    return file.subarray(28 + size + byteOffset, 28 + size + byteOffset + byteLength);
  };
  const array = (id, Type, width) => {
    const { bufferView, byteOffset = 0, count } = json.accessors[id];
    const bytes = view(bufferView).subarray(byteOffset, byteOffset + count * width * 4);
    return new Type(Uint8Array.from(bytes).buffer);
  };
  const [{ attributes, indices }] = json.meshes[0].primitives;
  return {
    P: array(attributes.POSITION, Float32Array, 3),
    N: array(attributes.NORMAL, Float32Array, 3),
    U: array(attributes.TEXCOORD_0, Float32Array, 2),
    I: array(indices, Uint32Array, 1),
    image: (id) => view(json.images[id].bufferView),
  };
}

/** Menos triângulos. Os pontos em que `keep` é verdadeiro ficam todos. */
export async function reduce({ P, N, U, I }, triangles, keep) {
  const count = P.length / 3;
  const extra = new Float32Array(count * 5);
  const lock = new Uint8Array(count);
  for (let i = 0; i < count; i++) {
    extra.set([...N.subarray(i * 3, i * 3 + 3), ...U.subarray(i * 2, i * 2 + 2)], i * 5);
    if (keep(...P.subarray(i * 3, i * 3 + 3))) lock[i] = 1;
  }
  await MeshoptSimplifier.ready;
  const weights = [0.6, 0.6, 0.6, 0.4, 0.4];
  const [reduced] = MeshoptSimplifier.simplifyWithAttributes(
    I,
    P,
    3,
    extra,
    5,
    weights,
    lock,
    triangles * 3,
    0.05,
  );
  const ids = new Map();
  const index = Array.from(reduced, (v) => {
    if (!ids.has(v)) ids.set(v, ids.size);
    return ids.get(v);
  });
  const order = [...ids.keys()];
  return {
    index,
    points: order.map((v) => [...P.subarray(v * 3, v * 3 + 3)]),
    normals: order.map((v) => [...N.subarray(v * 3, v * 3 + 3)]),
    uv: order.map((v) => [...U.subarray(v * 2, v * 2 + 2)]),
  };
}

/** Pontos no mesmo lugar contam como um só; devolve também os vizinhos de cada um. */
export function neighbours(points, index) {
  const weld = new Map();
  const same = points.map((p, i) => {
    const key = p.map((v) => Math.round(v * 1e5)).join();
    if (!weld.has(key)) weld.set(key, i);
    return weld.get(key);
  });
  const near = points.map(() => new Set());
  for (let i = 0; i < index.length; i += 3)
    for (let k = 0; k < 3; k++) {
      const [a, b] = [same[index[i + k]], same[index[i + ((k + 1) % 3)]]];
      near[a].add(b);
      near[b].add(a);
    }
  return { same, near };
}

/** Cor da textura em uma coordenada UV. */
export async function sampler(image) {
  const { data, info } = await sharp(image)
    .removeAlpha()
    .raw()
    .toBuffer({ resolveWithObject: true });
  return ([u, v]) => {
    const x = Math.min(info.width - 1, Math.floor(u * info.width));
    const y = Math.min(info.height - 1, Math.floor(v * info.height));
    return [...data.subarray((y * info.width + x) * 3, (y * info.width + x) * 3 + 3)];
  };
}

export async function saveTexture(image, width, quality, name) {
  const out = await sharp(image).resize(width).webp({ quality, smartSubsample: true }).toBuffer();
  writeFileSync(`public/media/${name}`, out);
  console.log(name, Math.round(out.length / 1024), 'KB');
}
