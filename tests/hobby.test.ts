import assert from 'node:assert/strict';
import { test } from 'node:test';
import { FLASH, flash, hobbyAt, STEER, steer } from '../src/scene/boneco/hobby.ts';

test('cada quadro de "Fora dele" traz o seu objeto, e fora deles não há nenhum', () => {
  const frames = [0, 800, 1600].map((top) => ({ top, bottom: top + 800 }));
  assert.equal(hobbyAt(frames, -1), null);
  assert.equal(hobbyAt(frames, 0), 'violao');
  assert.equal(hobbyAt(frames, 800), 'fotos');
  assert.equal(hobbyAt(frames, 2399), 'largada');
  assert.equal(hobbyAt(frames, 2400), null);
  assert.equal(hobbyAt([], 100), null);
});

test('o volante vira para os dois lados e volta reto; o clarão apaga inteiro', () => {
  const turns = Array.from({ length: 96 }, (_, i) => steer((i / 95) * STEER));
  assert.ok(Math.max(...turns) > 0.25 && Math.min(...turns) < -0.15);
  for (const t of [-1, 0, STEER, STEER + 1]) assert.equal(steer(t), 0);
  for (const t of [-1, 0, FLASH, FLASH + 1]) assert.equal(flash(t), 0);
  assert.ok(flash(FLASH * 0.15) > 0.99);
});
