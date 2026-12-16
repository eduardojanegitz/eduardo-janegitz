import assert from 'node:assert/strict';
import test from 'node:test';
import { flap, jump, loop, part } from '../src/scene/boneco/jogada.ts';

const near = (a: number, b: number) => assert.ok(Math.abs(a - b) < 1e-6, `${a} não é ${b}`);

test('todo objeto começa e termina no lugar dele', () => {
  for (const t of [0, 1]) {
    near(jump(t).y, 0);
    near(jump(t).stretch, 0);
    near(flap(t), 0);
    near(part(t), 0);
    near(loop(t, 1, 0.4).x, 0);
    near(loop(t, 1, 0.4).y, 0);
  }
  near(jump(1).turn, 1);
  near(Math.abs(loop(1, 1, 0.4).roll), 2 * Math.PI);
});

test('o avião gira sem dar saltos', () => {
  let before = 0;
  for (let t = 0; t <= 1; t += 0.005) {
    const { roll } = loop(t, 1, 0.4);
    assert.ok(Math.abs(roll - before) < 0.2, `saltou em ${t}`);
    before = roll;
  }
});
