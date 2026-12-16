import assert from 'node:assert/strict';
import { test } from 'node:test';
import { HOUR_SCRIPT, isNight } from '../src/lib/hora.ts';
import { YAWN, yawnAt } from '../src/scene/boneco/bocejo.ts';

test('a noite vai das 18h às 6h, e o script da página segue a mesma regra', () => {
  for (let hour = 0; hour < 24; hour++) {
    assert.equal(isNight(hour), hour >= 18 || hour < 6, `${hour}h`);
    const dataset: Record<string, string> = {};
    new Function('location', 'document', HOUR_SCRIPT)(
      { search: `?hora=${hour}` },
      { documentElement: { dataset } },
    );
    assert.equal('noite' in dataset, isNight(hour), `script às ${hour}h`);
  }
});

test('o bocejo começa e termina no rosto de sempre, com a mão na boca aberta', () => {
  for (const t of [-1, 0, YAWN, YAWN + 1])
    for (const [part, value] of Object.entries(yawnAt(t)))
      assert.equal(value, 0, `${part} em ${t}`);
  const middle = yawnAt(1.5);
  assert.ok(middle.open > 0.99 && middle.hand > 0.99 && middle.shut > 0.99);
});
