import assert from 'node:assert/strict';
import { test } from 'node:test';
import { en } from '../src/content/en.ts';
import { pt } from '../src/content/pt.ts';
import {
  cascade,
  FASES,
  GAP,
  spring,
  stepAtLine,
  stepWaiting,
  stride,
} from '../src/scene/boneco/fases.ts';

test('cada degrau da trajetória tem um objeto, nos dois idiomas', () => {
  assert.equal(pt.about.path.length, FASES.length);
  assert.equal(en.about.path.length, FASES.length);
  assert.equal(FASES[pt.about.path.findIndex(({ year }) => year === '2022')], 'headset');
  assert.equal(FASES[pt.about.path.findIndex(({ year }) => year === '2023')], 'notebook');
});

test('cada giro da roda acende o degrau seguinte', () => {
  const years = FASES.map((_, i) => stepWaiting(i * GAP));
  assert.deepEqual(years, [0, 1, 2, 3, 4, 5]);
  // A troca acontece antes da metade do caminho.
  assert.equal(stepWaiting(GAP * 0.45), 1);
  assert.equal(stepWaiting(-3 * GAP), -1);
  assert.equal(stepWaiting(8 * GAP), -1);
});

test('um impulso forte não pula degraus, nem subindo', () => {
  const start = 5000;
  const end = start + 5 * GAP;
  const from = (at: number, delta: number, held = false) =>
    stride({ at, target: at, delta, start, held });
  assert.equal(from(start - 900, 3000), start);
  assert.equal(from(start, 3000), start + GAP);
  assert.equal(from(end + 900, -3000), end);
  assert.equal(from(end, -3000), end - GAP);
  // Saindo pelo fim ou pelo começo, a rolagem é livre.
  assert.equal(from(end, 3000), end + 3000);
  assert.equal(from(start, -3000), start - 3000);
  assert.equal(from(end + 900, 100), end + 1000);
});

test('o objeto que acabou de chegar não é pulado', () => {
  const start = 5000;
  const headset = start + 3 * GAP;
  assert.equal(stride({ at: headset, target: headset, delta: 900, start, held: true }), headset);
  assert.equal(stride({ at: headset, target: headset, delta: -900, start, held: true }), headset);
  // Entre degraus com o mesmo objeto, não há espera.
  assert.equal(stride({ at: start, target: start, delta: 900, start, held: true }), start + GAP);
});

test('gestos pequenos do trackpad passam inteiros', () => {
  assert.equal(stride({ at: 5010, target: 5020, delta: 4, start: 5000, held: false }), 5024);
});

test('em lista, acende o degrau que chegou à linha de leitura', () => {
  const tops = [100, 200, 300];
  assert.equal(stepAtLine(tops, 400, 50), -1);
  assert.equal(stepAtLine(tops, 400, 250), 1);
  assert.equal(stepAtLine(tops, 400, 390), 2);
  assert.equal(stepAtLine(tops, 400, 410), -1);
});

test('o objeto chega, passa um pouco e para, em qualquer taxa de quadros', () => {
  const run = (fps: number) => {
    let mola = { at: 0, speed: 0 };
    let peak = 0;
    for (let i = 0; i < fps * 1.5; i++) {
      mola = spring(mola, 1, 1 / fps);
      peak = Math.max(peak, mola.at);
    }
    return { mola, peak };
  };
  for (const fps of [30, 60, 120]) {
    const { mola, peak } = run(fps);
    assert.deepEqual(mola, { at: 1, speed: 0 });
    assert.ok(peak > 1.01 && peak < 1.2, `pico ${peak}`);
  }
});

test('a turma chega em cascata, sai junta e para de se mexer', () => {
  let springs = Array.from({ length: 6 }, () => ({ at: 0, speed: 0 }));
  let still = false;
  for (let i = 0; i < 6; i++) ({ springs } = cascade(springs, true, 1 / 60));
  assert.ok(springs[0]!.at > 0.2);
  assert.equal(springs[5]!.at, 0);
  let time = 0;
  for (; !still && time < 5; time += 1 / 60) ({ springs, still } = cascade(springs, true, 1 / 60));
  assert.ok(still && time < 2, `levou ${time} s`);
  ({ springs } = cascade(springs, false, 1 / 60));
  assert.ok(springs.every(({ at }) => at < 1));
});
