import assert from 'node:assert/strict';
import { test } from 'node:test';
import { farewell, signs } from '../src/scene/boneco/despedida.ts';

test('a despedida começa com a janela do tamanho da página', () => {
  assert.deepEqual(farewell(0), { walk: 0, window: 1, arms: 0, proud: 0 });
});

test('no fim ele está no centro, com a janela nas mãos', () => {
  const { walk, window, arms, proud } = farewell(1);
  assert.deepEqual([walk, arms, proud], [1, 1, 1]);
  // Abaixo disto a janela 3D já está no tamanho pequeno (ver `grow` em montagem.ts).
  assert.ok(window < 0.42);
});

test('os braços só se fecham com a janela quase pequena', () => {
  assert.equal(farewell(0.5).arms, 0);
  assert.ok(farewell(0.7).window < 0.5);
});

test('a assinatura não pisca se a pessoa ficar parada no meio', () => {
  assert.equal(signs(0.5, false), false);
  assert.equal(signs(0.61, false), true);
  assert.equal(signs(0.5, true), true);
  assert.equal(signs(0.2, true), false);
});
