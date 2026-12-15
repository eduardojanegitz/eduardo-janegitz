import assert from 'node:assert/strict';
import { test } from 'node:test';
import { strideAt, tapAt } from '../src/scene/boneco/passeio.ts';

test('o cursor chega em cada peça no instante em que a palavra salta', () => {
  for (let i = 0; i < 4; i++) {
    const before = strideAt(tapAt(i) - 1e-4, 4);
    assert.equal(before.leg, i);
    assert.ok(before.amount > 0.999 && before.lift < 0.01);
    // Logo depois do toque ele ainda está sobre a peça.
    if (i < 3) assert.equal(strideAt(tapAt(i) + 0.02, 4).amount, 0);
  }
});

test('o passeio é curto e termina', () => {
  assert.equal(strideAt(0, 4).amount, 0);
  assert.equal(strideAt(tapAt(3), 4).leg, 4);
  assert.ok(tapAt(3) < 1.6);
});
