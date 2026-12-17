import assert from 'node:assert/strict';
import { test } from 'node:test';
import { Vector3 } from 'three';
import { follow, GRASP, JOINTS } from '../src/scene/boneco/mao.ts';

test('a mão fechada dobra só os dedos: o punho fica parado, e a ponta segue a última junta', () => {
  assert.deepEqual(follow(new Vector3()), [0, 0, 0]);
  const wrist = JOINTS.thumb.clone().multiplyScalar(0.8);
  assert.deepEqual(follow(wrist), [0, 0, 0]);
  const [knuckle, finger, thumb] = follow(JOINTS.finger.clone().multiplyScalar(1.2));
  assert.ok(finger > 0.99 && knuckle < 0.01 && thumb === 0);
  for (let i = 0; i <= 20; i++) {
    const sum = follow(GRASP.clone().multiplyScalar(i / 12)).reduce((a, b) => a + b);
    assert.ok(sum >= 0 && sum <= 1 + 1e-9);
  }
});
