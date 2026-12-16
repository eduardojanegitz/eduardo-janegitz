import assert from 'node:assert/strict';
import { test } from 'node:test';
import { arrive } from '../src/motion/entrada.ts';

const base = { at: 0, target: 0, delta: 100, start: 900, holding: false };

test('na abertura, rolar devagar é livre', () => {
  assert.equal(arrive(base), 'livre');
  assert.equal(arrive({ ...base, at: 300, target: 400 }), 'livre');
});

test('um impulso forte para na janela, sem correr nem demorar', () => {
  const seconds = arrive({ ...base, delta: 3000 });
  assert.ok(typeof seconds === 'number' && seconds >= 0.35 && seconds <= 0.8);
  // Quem já está quase lá chega mais rápido.
  assert.ok(Number(arrive({ ...base, at: 700, target: 700 })) < seconds);
});

test('o resto do impulso não empurra a pessoa para além da janela', () => {
  assert.equal(arrive({ ...base, at: 400, target: 900 }), 'segura');
  assert.equal(arrive({ ...base, at: 900, target: 900, holding: true }), 'segura');
  assert.equal(arrive({ ...base, at: 900, target: 900 }), 'livre');
});

test('voltar é sempre livre', () => {
  assert.equal(arrive({ ...base, at: 900, target: 900, delta: -100, holding: true }), 'livre');
});
