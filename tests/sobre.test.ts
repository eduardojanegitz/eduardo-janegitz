import assert from 'node:assert/strict';
import { test } from 'node:test';
import { avanca, parada, type Solta } from '../src/features/sobre/arremesso.ts';
import { atravessadas, forca, repouso } from '../src/features/sobre/cordas.ts';
import { classifica, distancia, espera, RECORDE } from '../src/features/sobre/reflexo.ts';

test('uma foto arremessada bate na borda, fica dentro e para', () => {
  const limits = { left: -100, right: 100, top: -50, bottom: 50 };
  let foto: Solta = { x: 0, y: 0, angle: 0, vx: 2400, vy: -900, spin: 90 };
  let turned = false;
  for (let i = 0; i < 600 && !parada(foto); i++) {
    foto = avanca(foto, limits, 1 / 60);
    turned ||= foto.vx < 0;
    assert.ok(Math.abs(foto.x) <= 100 && Math.abs(foto.y) <= 50);
  }
  assert.ok(turned);
  assert.ok(parada(foto));
});

test('o movimento toca só as cordas que atravessa, e a vibração se apaga', () => {
  const width = 1000;
  assert.deepEqual(atravessadas(0, width, width), [0, 1, 2, 3, 4, 5]);
  assert.deepEqual(atravessadas(repouso(2, width) + 9, repouso(2, width) - 9, width), [2]);
  assert.deepEqual(atravessadas(100, 100, width), []);
  assert.ok(forca({ force: 20, at: 0.5, time: 0 }, 4000) < 0.1);
});

test('a largada nunca apaga cedo demais e classifica o reflexo', () => {
  assert.ok(espera(0) >= 900 && espera(1) <= 3000);
  assert.equal(classifica(36), 'chute');
  assert.equal(classifica(RECORDE - 1), 'ganhou');
  assert.equal(classifica(RECORDE), 'empate');
  assert.equal(classifica(RECORDE + 1), 'quase');
  assert.equal(classifica(900), 'boxes');
  assert.ok(distancia(RECORDE - 1) > distancia(RECORDE) && distancia(RECORDE) > distancia(240));
  assert.ok(distancia(100) < 100 && distancia(5000) > 0);
});
