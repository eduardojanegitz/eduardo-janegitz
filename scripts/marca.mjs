// O desenho da marca: "Eduardo Janegitz" à mão e o logo E e J, em curvas de Bézier.
// Gera src/ui/marca.ts, src/app/icon.svg e src/app/apple-icon.png: node scripts/marca.mjs
// Traço = [início, ...trechos]; trecho = [controle 1, controle 2, fim]. Linha de base em y = 140.
import { writeFileSync } from 'node:fs';
import sharp from 'sharp';

const move = (strokes, f) =>
  strokes.map(([from, ...rest]) => [f(from), ...rest.map((c) => c.map(f))]);
const slant = (strokes) => move(strokes, ([x, y]) => [x + (140 - y) * 0.16, y]);
const sample = ([from, ...rest], steps = 60) => {
  let a = from;
  return rest.flatMap(([b, c, d]) => {
    const points = Array.from({ length: steps + 1 }, (_, i) => {
      const [t, u] = [i / steps, 1 - i / steps];
      return [0, 1].map(
        (k) => u ** 3 * a[k] + 3 * u * u * t * b[k] + 3 * u * t * t * c[k] + t ** 3 * d[k],
      );
    });
    a = d;
    return points;
  });
};
const length = (stroke) =>
  sample(stroke).reduce(
    (sum, p, i, all) => (i ? sum + Math.hypot(p[0] - all[i - 1][0], p[1] - all[i - 1][1]) : 0),
    0,
  );
const bounds = (strokes, margin) => {
  const points = strokes.flatMap((s) => sample(s));
  const [xs, ys] = [0, 1].map((k) => points.map((p) => p[k]));
  const [x, y] = [Math.min(...xs) - margin, Math.min(...ys) - margin];
  return [x, y, Math.max(...xs) + margin - x, Math.max(...ys) + margin - y];
};
const text = (values) => values.map((v) => +v.toFixed(1)).join(' ');
const path = ([from, ...rest]) =>
  `M${text(from)}${rest.map((c) => `C${c.map(text).join(' ')}`).join('')}`;

/** Uma caneta que guarda a letra em que está e o traço que está fazendo. */
function pen() {
  const strokes = [];
  let current;
  let x = 0;
  const at = ([a, b]) => [x + a, b];
  const end = () => (current.length === 1 ? current[0] : current.at(-1)[2]);
  const p = {
    strokes,
    next: (width) => (x += width),
    down: (...a) => strokes.push((current = [at(a)])),
    curve: (...c) => current.push(c.map(at)),
    line: (...a) => current.push([end(), at(a), at(a)]),
    /** Liga à letra seguinte saindo na horizontal. */
    join: (out, control, to) => {
      const from = end();
      current.push([[from[0] + out, from[1]], at(control), at(to)]);
    },
    bowl: () => {
      p.down(54, 92);
      p.curve([50, 83], [42, 78], [31, 78]);
      p.curve([13, 78], [0, 92], [0, 110]);
      p.curve([0, 128], [11, 140], [25, 140]);
      p.curve([42, 140], [54, 124], [54, 102]);
    },
    foot: (a) => {
      p.line(a, 118);
      p.curve([a, 132], [a + 6, 140], [a + 15, 140]);
    },
    stem: (a, top) => {
      p.down(a, top);
      p.foot(a);
    },
  };
  return p;
}

function janegitz() {
  const p = pen();
  // J
  p.down(50, 72);
  p.curve([32, 70], [20, 58], [20, 42]);
  p.curve([20, 18], [46, 4], [80, 4]);
  p.curve([112, 4], [124, 18], [124, 46]);
  p.curve([124, 80], [124, 112], [124, 146]);
  p.curve([124, 180], [104, 202], [74, 202]);
  p.curve([50, 202], [36, 190], [36, 174]);
  p.curve([36, 146], [110, 150], [156, 112]);
  // a
  p.next(161);
  p.bowl();
  p.stem(54, 80);
  // n
  p.next(102);
  p.join(13, [-10, 78], [4, 78]);
  p.curve([13, 78], [17, 85], [17, 95]);
  p.line(17, 140);
  p.curve([17, 104], [28, 78], [45, 78]);
  p.curve([57, 78], [62, 87], [62, 100]);
  p.foot(62);
  // e
  p.next(101);
  p.join(26, [48, 124], [48, 99]);
  p.curve([48, 86], [40, 78], [28, 78]);
  p.curve([11, 78], [0, 92], [0, 110]);
  p.curve([0, 128], [12, 140], [30, 140]);
  // g
  p.next(78);
  p.join(17, [-8, 126], [1, 106]);
  p.bowl();
  p.down(54, 80);
  p.line(54, 160);
  p.curve([54, 186], [40, 202], [19, 202]);
  p.curve([2, 202], [-8, 193], [-8, 181]);
  p.curve([-8, 158], [58, 160], [80, 102]);
  // i
  p.next(103);
  p.curve([-11, 84], [-7, 78], [-3, 78]);
  p.curve([0, 78], [0, 84], [0, 92]);
  p.foot(0);
  // t
  p.next(57);
  p.join(14, [-4, 118], [0, 92]);
  p.line(0, 34);
  p.foot(0);
  // z
  p.next(59);
  p.join(14, [-10, 84], [2, 80]);
  p.curve([14, 75], [26, 86], [46, 78]);
  p.line(0, 140);
  p.curve([14, 128], [26, 140], [42, 140]);
  p.curve([66, 140], [92, 126], [116, 104]);
  // Só depois a caneta volta, corta o t e pinga o i.
  p.next(-59);
  p.down(-20, 78);
  p.curve([-6, 74], [10, 80], [27, 75]);
  p.next(-57);
  p.down(0, 50);
  p.line(0, 50);
  return p.strokes;
}

function eduardo() {
  const p = pen();
  p.down(86, 36);
  p.curve([86, 17], [73, 4], [54, 4]);
  p.curve([34, 4], [23, 17], [23, 33]);
  p.curve([23, 53], [40, 65], [64, 65]);
  p.curve([34, 65], [6, 80], [6, 106]);
  p.curve([6, 128], [21, 140], [44, 140]);
  // d
  p.next(103);
  p.join(26, [-12, 130], [1, 106]);
  p.bowl();
  p.stem(54, 8);
  // u
  p.next(97);
  p.join(13, [-11, 78], [-3, 78]);
  p.curve([0, 78], [0, 84], [0, 92]);
  p.line(0, 112);
  p.curve([0, 130], [9, 140], [23, 140]);
  p.curve([40, 140], [51, 124], [51, 102]);
  p.stem(51, 80);
  // a
  p.next(93);
  p.join(14, [-8, 126], [1, 106]);
  p.bowl();
  p.stem(54, 80);
  // r
  p.next(102);
  p.join(13, [-10, 78], [4, 78]);
  p.curve([13, 78], [17, 85], [17, 95]);
  p.line(17, 140);
  p.curve([17, 104], [27, 78], [43, 78]);
  p.curve([50, 78], [55, 81], [57, 87]);
  // d
  p.next(75);
  p.bowl();
  p.stem(54, 8);
  // o
  p.next(97);
  p.join(14, [-8, 126], [1, 106]);
  p.down(30, 78);
  p.curve([12, 78], [0, 92], [0, 110]);
  p.curve([0, 128], [11, 140], [27, 140]);
  p.curve([45, 140], [57, 126], [57, 108]);
  p.curve([57, 90], [46, 78], [30, 78]);
  return p.strokes;
}

const E = [
  [86, 42],
  [
    [86, 24],
    [74, 14],
    [56, 14],
  ],
  [
    [36, 14],
    [25, 27],
    [25, 44],
  ],
  [
    [25, 64],
    [42, 75],
    [66, 75],
  ],
  [
    [36, 75],
    [12, 90],
    [12, 120],
  ],
  [
    [12, 144],
    [26, 158],
    [48, 158],
  ],
  [
    [104, 158],
    [176, 146],
    [236, 104],
  ],
];
const J = [
  [140, 70],
  [
    [126, 68],
    [118, 56],
    [118, 43],
  ],
  [
    [118, 24],
    [136, 14],
    [160, 14],
  ],
  [
    [184, 14],
    [194, 25],
    [194, 48],
  ],
  [
    [194, 82],
    [194, 112],
    [194, 144],
  ],
  [
    [194, 176],
    [176, 196],
    [146, 196],
  ],
  [
    [126, 196],
    [114, 188],
    [106, 176],
  ],
];

const surname = slant(janegitz());
// O primeiro nome cabe entre o topo do J e o pingo do i.
const name = move(slant(eduardo()), ([x, y]) => [x * 0.4 + 200, (y - 140) * 0.4 + 47]);
const [e, j] = slant([E, J]);

/** Início e duração de cada traço, em fração do tempo total da escrita. */
const total = [...name, ...surname].reduce((sum, s) => sum + length(s), 0);
let written = 0;
const timed = (strokes) =>
  strokes.map((s) => {
    const entry = {
      d: path(s),
      start: +(written / total).toFixed(4),
      time: +(length(s) / total).toFixed(4),
    };
    written += length(s);
    return entry;
  });
// O J abre espaço para o fim do E, que passa por cima dele.
const crossing = sample(e).filter(([x]) => x > 160);
const data = {
  assinatura: {
    viewBox: text(bounds(surname, 9.5)),
    eduardo: timed(name),
    janegitz: timed(surname),
  },
  logo: {
    viewBox: text(bounds([e, j], 10)),
    e: path(e),
    j: path(j),
    corte: `M${crossing
      .filter((_, i) => i % 6 === 0)
      .map(text)
      .join('L')}`,
  },
};
writeFileSync(
  'src/ui/marca.ts',
  `// Gerado por scripts/marca.mjs. Mude o desenho lá.\nexport const marca = ${JSON.stringify(data)};\n`,
);

const BLUE = '#3f7bff';
const PAPER = '#f4f7ff';
const square = (strokes, margin) => {
  const [x, y, w, h] = bounds(strokes, margin);
  const side = Math.max(w, h);
  return text([x - (side - w) / 2, y - (side - h) / 2, side, side]);
};
const line = (d, width, color, extra = '') =>
  `<path d="${d}" fill="none" stroke="${color}" stroke-width="${width}" stroke-linecap="round" stroke-linejoin="round"${extra}/>`;
// Na aba do navegador o E e J vira um borrão: ali vai só o J do sobrenome.
const tab = [surname[0]];
const box = square(tab, 44);
const [bx, by, side] = box.split(' ');
writeFileSync(
  'src/app/icon.svg',
  `<svg xmlns="http://www.w3.org/2000/svg" viewBox="${box}"><rect x="${bx}" y="${by}" width="${side}" height="${side}" rx="${(side * 0.22).toFixed(1)}" fill="${BLUE}"/>${line(path(surname[0]), 30, PAPER)}</svg>\n`,
);
const large = square([e, j], 42);
const [lx, ly, ls] = large.split(' ');
await sharp(
  Buffer.from(
    `<svg xmlns="http://www.w3.org/2000/svg" width="180" height="180" viewBox="${large}"><rect x="${lx}" y="${ly}" width="${ls}" height="${ls}" fill="${BLUE}"/>${line(data.logo.j, 19, PAPER)}${line(data.logo.corte, 34, BLUE, ' style="stroke-linecap:butt"')}${line(data.logo.e, 19, PAPER)}</svg>`,
  ),
)
  .png()
  .toFile('src/app/apple-icon.png');
console.log('marca.ts, icon.svg e apple-icon.png prontos');
