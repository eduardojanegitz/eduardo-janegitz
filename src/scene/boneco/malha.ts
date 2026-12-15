import { BufferAttribute, BufferGeometry } from 'three';

interface PartMeta {
  vertices: number;
  indices: number;
  escala: number;
  posicao: number;
  normal: number;
  cor: number;
  indice: number;
  uv: number;
}

/** Desfaz as diferenças gravadas por scripts/pacote.mjs, um bloco de `count` por canal. */
function restore(read: (i: number) => number, count: number, channels: number): Float32Array {
  const values = new Float32Array(count * channels);
  for (let a = 0; a < channels; a++) {
    let sum = 0;
    for (let i = 0; i < count; i++) {
      sum += read(a * count + i);
      values[i * channels + a] = sum;
    }
  }
  return values;
}

function build(buffer: ArrayBuffer, base: number, meta: PartMeta): BufferGeometry {
  const count = meta.vertices;
  const wide = (offset: number, length: number) => {
    const bytes = new Uint8Array(buffer, base + offset, length * 2);
    return (i: number) => {
      const z = (bytes[i] ?? 0) | ((bytes[length + i] ?? 0) << 8);
      return z & 1 ? -(z + 1) / 2 : z / 2;
    };
  };
  const narrow = (offset: number, length: number) => {
    const bytes = new Int8Array(buffer, base + offset, length);
    return (i: number) => bytes[i] ?? 0;
  };

  const position = restore(wide(meta.posicao, count * 3), count, 3);
  for (let i = 0; i < position.length; i++) {
    position[i] = ((position[i] ?? 0) / 4095) * meta.escala;
  }
  // As diferenças de 8 bits dão a volta em 256; & 255 recupera o valor original.
  const octa = restore(narrow(meta.normal, count * 2), count, 2);
  const tint = restore(narrow(meta.cor, count * 4), count, 4);
  const normal = new Float32Array(count * 3);
  const marks = new Uint8Array(count * 4);
  const signed = (value: number) => (((value & 255) << 24) >> 24) / 127;
  for (let i = 0; i < count; i++) {
    let x = signed(octa[i * 2] ?? 0);
    let y = signed(octa[i * 2 + 1] ?? 0);
    const z = 1 - Math.abs(x) - Math.abs(y);
    if (z < 0) {
      [x, y] = [(1 - Math.abs(y)) * Math.sign(x || 1), (1 - Math.abs(x)) * Math.sign(y || 1)];
    }
    const length = Math.hypot(x, y, z) || 1;
    normal.set([x / length, y / length, z / length], i * 3);

    for (let a = 0; a < 4; a++) marks[i * 4 + a] = tint[i * 4 + a] ?? 0;
  }
  const index = new Uint16Array(restore(wide(meta.indice, meta.indices), meta.indices, 1));
  const geometry = new BufferGeometry();
  geometry.setAttribute('position', new BufferAttribute(position, 3));
  geometry.setAttribute('normal', new BufferAttribute(normal, 3));
  geometry.setAttribute('marca', new BufferAttribute(marks, 4, true));
  const uv = restore(wide(meta.uv, count * 2), count, 2).map((value) => value / 8191);
  geometry.setAttribute('uv', new BufferAttribute(uv, 2));
  geometry.setIndex(new BufferAttribute(index, 1));
  return geometry;
}

async function unpack<M>(url: string): Promise<{ buffer: ArrayBuffer; base: number; meta: M }> {
  const response = await fetch(url);
  if (!response.ok || !response.body)
    throw new Error(`Personagem indisponível: ${response.status}`);
  const stream = response.body.pipeThrough(new DecompressionStream('gzip'));
  const buffer = await new Response(stream).arrayBuffer();
  const size = new DataView(buffer).getUint32(0, true);
  const meta = JSON.parse(new TextDecoder().decode(new Uint8Array(buffer, 4, size))) as M;
  return { buffer, base: 4 + size, meta };
}

/** Malha única, com cor e relevo em textura: o boneco de scripts/preparar-boneco.mjs. */
export async function loadBody(url: string): Promise<BufferGeometry> {
  const { buffer, base, meta } = await unpack<{ partes: { corpo: PartMeta } }>(url);
  return build(buffer, base, meta.partes.corpo);
}
