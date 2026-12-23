import test from 'node:test';
import assert from 'node:assert/strict';
import { alarms, sameButBuilt } from '../rdt-settle.mjs';

test('a file that only got a new build time counts as unchanged', () => {
  assert.equal(sameButBuilt({ v: 1, built: 'a', segments: [1] }, { v: 1, built: 'b', segments: [1] }), true);
  assert.equal(sameButBuilt({ v: 1, built: 'a', segments: [1] }, { v: 1, built: 'b', segments: [2] }), false);
});
test('ordinary days pass, a large loss stops the job', () => {
  assert.deepEqual(alarms([{ id: 'a', before: 1000, after: 990 }, { id: 'b', before: 10, after: 2 }]), []);
  assert.equal(alarms([{ id: 'a', before: 1000, after: 950 }]).length, 1);
  assert.equal(alarms([{ id: 'a', before: 10000, after: 10000 }, { id: 'b', before: 30, after: 5 }]).length, 1);
});
