import assert from 'node:assert/strict';
import { test } from 'node:test';
import { Vector3 } from 'three';
import { reachTo } from '../src/scene/boneco/alcance.ts';

const limb = {
  shoulder: new Vector3(0.155, 0.175, 0.07),
  elbow: new Vector3(0.29, -0.02, 0.07),
  palm: new Vector3(0.45, -0.26, 0.08),
};
const palmAt = (target: Vector3) => {
  const [upper, fore] = reachTo(limb, target, new Vector3(1, -0.5, 0));
  const hand = limb.palm.clone().sub(limb.elbow).applyQuaternion(fore);
  return hand.add(limb.elbow).sub(limb.shoulder).applyQuaternion(upper).add(limb.shoulder);
};

test('a mão chega ao ponto pedido', () => {
  for (const target of [new Vector3(0.1, 0, 0.4), new Vector3(-0.1, 0.1, 0.3)])
    assert.ok(palmAt(target).distanceTo(target) < 1e-3);
});

test('longe demais, o braço estica na direção certa e não quebra', () => {
  const far = new Vector3(0.155, 0.175, 5);
  const palm = palmAt(far);
  assert.ok(palm.z > 0.5 && Math.abs(palm.x - 0.155) < 1e-2);
});
