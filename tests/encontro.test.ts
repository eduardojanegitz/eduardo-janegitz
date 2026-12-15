import assert from 'node:assert/strict';
import { test } from 'node:test';
import { lookAt, push, reachFor, staysPlaced } from '../src/scene/boneco/encontro.ts';

const origin = { x: 0, y: 0 };

test('a cabeça acompanha o lado do cursor sem torcer o pescoço', () => {
  assert.ok(lookAt({ x: 1, y: 0 }, origin).yaw > 0);
  assert.ok(lookAt({ x: -1, y: 0 }, origin).yaw < 0);
  assert.ok(lookAt({ x: 0, y: -1 }, origin).pitch > 0);
  const far = lookAt({ x: 1e3, y: -1e3 }, origin);
  assert.ok(far.yaw <= 0.75 && far.pitch <= 0.42);
});

test('só o braço do lado do cursor se abre, e só de perto', () => {
  const [left, right] = reachFor({ x: 1.4, y: 0 }, origin);
  assert.equal(left, 0);
  assert.ok(right > 0.9);
  assert.deepEqual(reachFor({ x: 9, y: 0 }, origin), [0, 0]);
});

test('peças fogem do cursor de perto e ficam quietas de longe', () => {
  assert.ok(push({ x: 0.4, y: 0 }, origin).x > 0.1);
  const far = push({ x: 5, y: 0 }, origin);
  assert.equal(Math.hypot(far.x, far.y), 0);
  assert.ok(Number.isFinite(push(origin, origin).x));
});

test('um toque troca a peça de lugar; arrastada, vale onde foi largada', () => {
  assert.equal(staysPlaced(false, false, false), true);
  assert.equal(staysPlaced(true, false, true), false);
  assert.equal(staysPlaced(false, true, true), true);
  assert.equal(staysPlaced(true, true, false), false);
});
