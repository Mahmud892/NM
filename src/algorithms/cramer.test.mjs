import test from 'node:test';
import assert from 'node:assert/strict';
import { solveCramer } from './cramer.js';

test('solveCramer returns the expected solution for a 2x2 system', () => {
  const result = solveCramer(
    [[2, 1], [1, -1]],
    [3, 0]
  );

  assert.deepStrictEqual(result.solution, [1, 1]);
  assert.equal(result.steps.length, 3);
});

test('solveCramer throws for singular matrices', () => {
  assert.throws(() => solveCramer(
    [[1, 2], [2, 4]],
    [3, 6]
  ), /determinant/i);
});

test('solveCramer handles a non-singular system without TDZ errors', () => {
  const result = solveCramer(
    [[4, 2], [1, 3]],
    [10, 5]
  );

  assert.deepStrictEqual(result.solution, [2, 1]);
});
