import assert from 'node:assert/strict';
import { test } from 'node:test';
import { tierFor } from '../src/lib/capability.ts';

test('níveis de capacidade', () => {
  const base = { reducedMotion: false, webgl2: true, saveData: false, memory: 8 };
  assert.equal(tierFor(base), 'completo');
  assert.equal(tierFor({ ...base, memory: undefined }), 'completo');
  assert.equal(tierFor({ ...base, webgl2: false }), 'leve');
  assert.equal(tierFor({ ...base, reducedMotion: true, webgl2: false }), 'calmo');
});
