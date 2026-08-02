import test from 'node:test';
import assert from 'node:assert/strict';
import { solveSOR } from './sor.js';

test('solveSOR converges to the correct solution for a simple 2x2 system', () => {
  const result = solveSOR(
    [[4, 1], [1, 3]],
    [5, 4],
    1.25,
    1e-8,
    100
  );

  assert.equal(result.converged, true);
  assert.ok(Math.abs(result.solution[0] - 1) < 1e-6);
  assert.ok(Math.abs(result.solution[1] - 1) < 1e-6);
});
