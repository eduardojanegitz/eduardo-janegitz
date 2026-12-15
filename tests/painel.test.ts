import assert from 'node:assert/strict';
import { test } from 'node:test';
import { blend, edge, fromInset } from '../src/scene/boneco/painel.ts';

test('a placa cresce sem deformar o canto', () => {
  // Distância entre o começo e o fim do canto: a mesma em qualquer largura.
  for (const length of [2, 5, 9]) {
    const corner = edge(1, 1, length, 0.1) - edge(1, 0, length, 0.1);
    assert.ok(Math.abs(corner - 0.1) < 1e-9);
    assert.ok(Math.abs(edge(1, 1, length, 0.1) - length / 2) < 1e-9);
    assert.ok(Math.abs(edge(-1, -1, length, 0.1) + length / 2) < 1e-9);
  }
  // Um canto maior que a placa para na metade dela.
  assert.equal(edge(1, 0, 1, 4), 0);
});

test('os recuos do CSS viram o lugar da peça, e a mistura chega nele', () => {
  const end = fromInset(0.5, 0, 0, 0.5);
  assert.deepEqual(end, { x: 0.25, y: -0.25, width: 0.5, height: 0.5 });
  const start = fromInset(0, 0, 0, 0);
  assert.deepEqual(blend(start, end, 0), start);
  assert.deepEqual(blend(start, end, 1), end);
});
