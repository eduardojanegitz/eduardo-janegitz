import assert from 'node:assert/strict';
import { test } from 'node:test';
import { KISS, LENGTH, listen, momentAt } from '../src/scene/boneco/abraco.ts';

const type = (text: string[]) => {
  let typed = '';
  let times = 0;
  for (const key of text) {
    const heard = listen(typed, key);
    typed = heard.typed;
    if (heard.found) times++;
  }
  return times;
};

test('a palavra vale no meio de outras letras, em maiúsculas e com Shift', () => {
  assert.equal(type([...'amor']), 1);
  assert.equal(type([...'xxamoramor']), 2);
  assert.equal(type(['Shift', 'A', 'm', 'Shift', 'O', 'r']), 1);
  assert.equal(type([...'amo r']), 0);
  assert.equal(type([...'roma']), 0);
});

test('a visita começa e termina fora da tela, sem tocar nele', () => {
  for (const t of [0, LENGTH]) {
    const { near, hug, kiss, blush } = momentAt(t);
    assert.ok([near, hug, kiss, blush].every((value) => Math.abs(value) < 1e-6));
  }
});

test('o beijo acontece dentro do abraço, com os dois lado a lado', () => {
  const { near, hug, kiss, shut } = momentAt(KISS);
  assert.deepEqual([near, hug, kiss], [1, 1, 1]);
  assert.ok(shut.her > 0.99 && shut.him < 0.01);
});

test('nada salta entre um quadro e o seguinte', () => {
  const values = (t: number) => {
    const { shut, wave, ...rest } = momentAt(t);
    return [...Object.values(rest), ...Object.values(shut), ...Object.values(wave)];
  };
  for (let t = 0; t < LENGTH; t += 1 / 60) {
    const [a, b] = [values(t), values(t + 1 / 60)];
    a.forEach((value, i) => assert.ok(Math.abs(value - (b[i] ?? NaN)) < 0.2, `t=${t}, ${i}`));
  }
});
