import assert from 'node:assert/strict';
import { test } from 'node:test';
import { approach, blinkAt, nodAt } from '../src/scene/boneco/ritmo.ts';

test('a aproximação independe da taxa de quadros', () => {
  let many = 0;
  for (let i = 0; i < 120; i++) many = approach(many, 1, 5, 1 / 120);
  assert.ok(Math.abs(many - approach(0, 1, 5, 1)) < 1e-9);
});

test('a piscada fecha e volta a abrir', () => {
  assert.equal(blinkAt(-1), 1);
  assert.ok(blinkAt(0.07) < 0.01);
  assert.equal(blinkAt(0.3), 1);
});

test('o "sim" desce duas vezes e termina com a cabeça no lugar', () => {
  assert.ok(nodAt(1) < 1e-9 && nodAt(0) < 1e-9 && nodAt(0.5) < 1e-9);
  assert.ok(nodAt(0.75) > 0.8);
  assert.ok(nodAt(0.25) > 0.5 && nodAt(0.25) < nodAt(0.75));
});
