// Transforma o modelo do Meshy (referencias/personagem-v3/modelo.glb) nos arquivos
// leves do site: malha reduzida com pesos de movimento, cor e relevo em WebP.
//
//   node scripts/preparar-boneco.mjs
import { neighbours, readModel, reduce, sampler, saveTexture, step } from './modelo.mjs';
import { createPackage } from './pacote.mjs';

const { abs, hypot, max } = Math;
const model = readModel('referencias/personagem-v3/modelo.glb');

/* ---------- menos triângulos, com a boca inteira preservada ---------- */
const { index, points, normals, uv } = await reduce(model, 44000, (x, y, z) => {
  const lips = 0.218 + 0.031 * (x / 0.112) ** 2;
  return z > 0.15 && abs(x) < 0.112 && abs(y - lips) < 0.009;
});

/* ---------- olhos: some o degrau da íris, que agora se mexe ---------- */
const { same, near } = neighbours(points, index);
const inEye = ([x, y, z]) => z > 0.12 && hypot((abs(x) - 0.12) / 0.062, (y - 0.432) / 0.037) < 1;
const eyeball = points.map((p, i) => same[i] === i && inEye(p));
for (let r = 0; r < 60; r++)
  for (const list of [points, normals]) {
    const next = list.map((v, i) => {
      if (!eyeball[i]) return v;
      const around = [...near[i]];
      return v.map((c, k) => around.reduce((sum, j) => sum + list[j][k], 0) / around.length);
    });
    next.forEach((v, i) => (list[i] = v));
  }
same.forEach((v, i) => {
  points[i] = points[v];
  if (inEye(points[v])) normals[i] = normals[v];
});

/* ---------- o que cada ponto acompanha ---------- */
const colour = await sampler(model.image(0));
const tints = points.map(([x, y, z], i) => {
  const [r, g, b] = colour(uv[i]);
  const side = abs(x);
  // Jaqueta: creme, claro e pouco saturado. Acompanha o corpo, nunca a cabeça.
  const cream = r > 170 && b / r > 0.68;
  const neck = 0.052 + (0.28 - z) * 0.2;
  const head = cream && y < 0.2 ? 0 : step(neck - 0.03, neck + 0.012, y);
  // Braço: distância ao longo e ao lado do eixo ombro-mão.
  const [dx, dy] = [side - 0.17, y + 0.04];
  const along = dx * 0.69 - dy * 0.72;
  // Abaixo da axila, uma linha separa a manga da lateral da jaqueta.
  const pit = 0.232 + max(0, -0.17 - y) * 0.25;
  const apart = 1 - step(-0.14, -0.05, y);
  const arm =
    (1 - head) * step(0, 0.1, along) * (1 - apart * (1 - step(pit - 0.02, pit + 0.016, side)));
  const fore = arm * step(0.15, 0.225, along);
  const dark = max(r, g, b) < 70;
  const hair = (y > 0.62 || z < -0.02) && y > 0.2 && (dark || y > 0.72) ? 1 : 0;
  return [head, arm, fore, hair].map((v) => Math.round(v * 255));
});

const pack = createPackage();
pack.part('corpo', { points, normals, index, tints, uv });
pack.write('public/media/boneco.bin');
await saveTexture(model.image(0), 2048, 80, 'boneco-cor.webp');
await saveTexture(model.image(2), 1024, 82, 'boneco-relevo.webp');
