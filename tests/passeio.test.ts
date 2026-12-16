import assert from 'node:assert/strict';
import { test } from 'node:test';
import { awaits, READABLE, strideAt, tapAt } from '../src/scene/boneco/passeio.ts';

test('o cursor chega em cada peça no instante em que a palavra salta', () => {
  for (let i = 0; i < 4; i++) {
    const before = strideAt(tapAt(i) - 1e-4, 4);
    assert.equal(before.leg, i);
    assert.ok(before.amount > 0.999 && before.lift < 0.01);
    // Logo depois do toque ele ainda está sobre a peça.
    if (i < 3) assert.ok(strideAt(tapAt(i) + 0.02, 4).amount < 0.1);
  }
});

test('o passeio é curto e termina', () => {
  assert.equal(strideAt(0, 4).amount, 0);
  assert.equal(strideAt(tapAt(3), 4).leg, 4);
  assert.ok(READABLE <= 1);
});

test('o cursor só espera sobre a peça enquanto a janela chega', () => {
  assert.equal(awaits(0.4, 0.5, false), true);
  assert.equal(awaits(0.5, 0.5, true), true);
  assert.equal(awaits(0.5, 0.4, true), false);
  // Os últimos pixels da rolagem não podem prendê-lo em cima dos textos.
  assert.equal(awaits(0.996, 1, false), false);
  assert.equal(awaits(0.5, 1, true), false);
});
