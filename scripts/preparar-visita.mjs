// Transforma o segundo modelo do Meshy (referencias/personagem-amor/modelo.glb) nos
// arquivos leves do easter egg. Só são baixados quando alguém descobre a palavra.
//
//   node scripts/preparar-visita.mjs
import { neighbours, readModel, reduce, sampler, saveTexture, step } from './modelo.mjs';
import { createPackage } from './pacote.mjs';

const { abs, max } = Math;
const model = readModel('referencias/personagem-amor/modelo.glb');
const { index, points, normals, uv } = await reduce(model, 52000, () => false);
const { same, near } = neighbours(points, index);
const colour = await sampler(model.image(0));

/* ---------- pele, cabelo ou vestido, pela cor e com os vizinhos desempatando ---------- */
const [SKIN, HAIR, DRESS] = [0, 1, 2];
let kind = points.map(([x, y, z], i) => {
  const [r, g, b] = colour(uv[i]);
  if (max(r, g, b) < 17 && y < 0.27 && z > -0.03) return DRESS;
  // Olhos, boca e brincos são escuros, mas ficam no rosto; perto da alça não há cabelo.
  if (y > 0.33 && z > 0.17 && abs(x) < 0.185) return SKIN;
  if (y > 0.42 && y < 0.5 && z > 0.05 && abs(x) < 0.23) return SKIN;
  if (y < 0.26 && z > -0.025 && abs(x) < 0.18) return SKIN;
  return r > 212 || y < -0.15 || (y < 0.3 && z > 0.02 && abs(x) < 0.16) ? SKIN : HAIR;
});
for (let round = 0; round < 3; round++)
  kind = kind.map((own, i) => {
    const votes = [0, 0, 0];
    for (const j of near[same[i]]) votes[kind[j]]++;
    votes[own] += 1.5;
    return votes.indexOf(Math.max(...votes));
  });

/* ---------- o que cada ponto acompanha ---------- */
const tints = points.map(([x, y], i) => {
  const type = kind[same[i]];
  const side = abs(x);
  const hair = type === HAIR ? 1 : 0;
  const head = hair || (type === DRESS ? 0 : step(0.235, 0.325, y));
  // Braço: distância ao longo do eixo ombro-mão. O vestido nunca vai junto.
  const along = (side - 0.16) * 0.575 - (y - 0.17) * 0.818;
  // Longe do eixo não é braço: é respingo claro no vestido.
  const off = abs((side - 0.16) * 0.818 + (y - 0.17) * 0.575);
  const arm =
    type === SKIN && y < 0.3 && off < 0.13
      ? step(-0.03, 0.08, along) * step(0.118, 0.17, side) * (1 - head)
      : 0;
  const fore = arm * step(0.17, 0.27, along);
  // As pontas do cabelo balançam; a raiz fica presa à cabeça.
  const loose = hair * step(0.62, 0.1, y);
  return [head, arm, fore, loose].map((v) => Math.round(v * 255));
});
// Na axila, pele e vestido dividem o movimento, para a costura não rasgar no abraço.
const armpit = points.map(
  ([x, y], i) => kind[same[i]] !== HAIR && abs(x) > 0.09 && abs(x) < 0.25 && y > -0.02 && y < 0.27,
);
for (let round = 0; round < 24; round++) {
  const next = tints.map((own, i) => {
    if (!armpit[i]) return own;
    const around = [...near[same[i]]].filter((j) => kind[j] !== HAIR);
    if (!around.length) return own;
    const mean = (k) => around.reduce((sum, j) => sum + tints[j][k], 0) / around.length;
    const base = tints[same[i]];
    return [own[0], ...[1, 2].map((k) => base[k] * 0.4 + mean(k) * 0.6), own[3]];
  });
  next.forEach((v, i) => (tints[i] = v));
}
tints.forEach((v, i) => (tints[i] = v.map(Math.round)));

const pack = createPackage();
pack.part('corpo', { points, normals, index, tints, uv });
pack.write('public/media/visita.bin');
await saveTexture(model.image(0), 2048, 78, 'visita-cor.webp');
await saveTexture(model.image(2), 1024, 78, 'visita-relevo.webp');
