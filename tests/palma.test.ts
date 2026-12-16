import assert from 'node:assert/strict';
import { test } from 'node:test';
import {
  next,
  raised,
  recoil,
  rest,
  teasing,
  type Onde,
  type Palma,
} from '../src/scene/boneco/palma.ts';

/** Deixa o tempo passar com o cursor no mesmo lugar. */
function pass(palma: Palma, onde: Onde, seconds: number): Palma {
  for (let t = 0; t < seconds; t += 1 / 60) palma = next(palma, onde, 1 / 60);
  return palma;
}
const offered = () => pass(rest(), 'perto', 0.5);

test('quem só passa por perto não chama a mão; quem fica, chama', () => {
  assert.equal(raised(pass(rest(), 'perto', 0.2)), false);
  assert.equal(raised(offered()), true);
});

test('ele espera, balança a mão e desiste', () => {
  assert.equal(teasing(pass(offered(), 'perto', 1)), false);
  assert.equal(teasing(pass(offered(), 'perto', 2.5)), true);
  const tired = pass(offered(), 'perto', 6.5);
  assert.equal(raised(tired), false);
  // Continuar por perto não faz a mão subir de novo em seguida.
  assert.equal(raised(pass(tired, 'perto', 10)), false);
});

test('a batida acontece uma vez, e a próxima oferta demora', () => {
  const hit = next(offered(), 'mao', 1 / 60);
  assert.equal(hit.fase, 'batida');
  const after = pass(hit, 'mao', 5);
  assert.equal(after.fase, 'descanso');
  assert.equal(raised(pass(after, 'perto', 10)), false);
  assert.equal(raised(pass(after, 'perto', 25)), true);
});

test('no celular, um toque rápido chama a mão e ela espera sem o dedo', () => {
  const tap = pass(rest(), 'perto', 0.08);
  const up = pass(tap, 'solto', 0.5);
  assert.equal(raised(up), true);
  assert.equal(raised(pass(up, 'solto', 3)), true);
  assert.equal(raised(pass(rest(), 'solto', 5)), false);
});

test('com uma peça na mão ou em viagem, ele não oferece e abaixa a que estava de pé', () => {
  assert.equal(raised(pass(rest(), 'ocupado', 5)), false);
  assert.equal(raised(next(offered(), 'ocupado', 1 / 60)), false);
});

test('o cursor é jogado para o lado e volta ao lugar', () => {
  assert.equal(recoil(0), 0);
  assert.ok(recoil(0.15) > 0.95 && recoil(0.35) > 0.95);
  assert.ok(recoil(0.78) < 0.02);
  assert.equal(recoil(5), 0);
});
