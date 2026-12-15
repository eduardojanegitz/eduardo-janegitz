// Formato do personagem: cabeçalho JSON e blocos de bytes comprimidos, lidos por
// src/scene/boneco/malha.ts.
import { writeFileSync } from 'node:fs';
import { gzipSync } from 'node:zlib';

const { abs, max } = Math;
/** Cada valor vira a diferença para o anterior: números pequenos, que o gzip comprime bem. */
const deltas = (values) => values.map((v, i) => v - (i ? values[i - 1] : 0));
/** Índices dão a volta em 16 bits; quem lê guarda em Uint16Array, que desfaz a volta. */
const wrap = (v) => ((v + 32768) & 65535) - 32768;
const narrow = (values) => Uint8Array.from(values, (v) => v & 255);
/** 16 bits com sinal em ziguezague, com os bytes baixos e altos em blocos separados. */
const wide = (values) => {
  const z = values.map((v) => (v < 0 ? -v * 2 - 1 : v * 2));
  if (z.some((v) => v > 65535)) throw new Error('diferença não cabe em 16 bits');
  return Uint8Array.from([...z.map((v) => v & 255), ...z.map((v) => v >> 8)]);
};

export function createPackage() {
  const chunks = [];
  const meta = { partes: {} };
  let offset = 0;
  const add = (array) => {
    const data = Buffer.from(array.buffer, array.byteOffset, array.byteLength);
    const padded = Buffer.concat([data, Buffer.alloc((4 - (data.length % 4)) % 4)]);
    const start = offset;
    chunks.push(padded);
    offset += padded.length;
    return start;
  };
  const part = (name, { points, normals, index: source, tints, uv }) => {
    const remap = new Map();
    const index = source.map((v) => {
      if (!remap.has(v)) remap.set(v, remap.size);
      return remap.get(v);
    });
    const order = [...remap.keys()];
    if (order.length > 65535) throw new Error(`${name} passou de 65535 vértices`);
    const scale = order.reduce((top, i) => max(top, ...points[i].map(abs)), 0);
    const q = order.map((v) => points[v].map((c) => Math.round((c / scale) * 4095)));
    const octa = order.map((v) => {
      const g = normals[v];
      const l = abs(g[0]) + abs(g[1]) + abs(g[2]) || 1;
      let [u, w] = [g[0] / l, g[1] / l];
      if (g[2] < 0) [u, w] = [(1 - abs(w)) * (u < 0 ? -1 : 1), (1 - abs(u)) * (w < 0 ? -1 : 1)];
      return [Math.round(u * 127), Math.round(w * 127)];
    });
    const shades = order.map((v) => tints[v]);
    const channels = (count, rows) =>
      Array.from({ length: count }, (_, a) => deltas(rows.map((v) => v[a]))).flat();
    meta.partes[name] = {
      vertices: order.length,
      indices: index.length,
      escala: scale,
      posicao: add(wide(channels(3, q))),
      normal: add(narrow(channels(2, octa))),
      cor: add(narrow(channels(4, shades))),
      indice: add(wide(deltas(index).map(wrap))),
      ...(uv && {
        uv: add(
          wide(
            channels(
              2,
              order.map((v) => uv[v].map((c) => Math.round(c * 8191))),
            ),
          ),
        ),
      }),
    };
    console.log(name, order.length, 'vértices');
  };
  const write = (path) => {
    const header = Buffer.from(JSON.stringify(meta));
    const pad = Buffer.alloc((4 - (header.length % 4)) % 4, 32);
    const lead = Buffer.alloc(4);
    lead.writeUInt32LE(header.length + pad.length);
    const file = gzipSync(Buffer.concat([lead, header, pad, ...chunks]), { level: 9 });
    writeFileSync(path, file);
    console.log('total', Math.round(file.length / 1024), 'KB');
  };
  return { meta, add, part, write };
}
