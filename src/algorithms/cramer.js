const deepCopy = (obj) => JSON.parse(JSON.stringify(obj));

export function solveCramer(matrixA, vectorB) {
  const n = matrixA.length;
  const determinantA = det(matrixA);

  if (Math.abs(determinantA) < 1e-12) {
    throw new Error('Cramer\'s rule requires a non-singular matrix. The determinant of A is approximately zero.');
  }

  const steps = [];
  const solution = [];

  const recordStep = (description, matrix, activeCol = -1) => {
    steps.push({
      type: 'determinant',
      description,
      matrix: deepCopy(matrix),
      activeCol,
    });
  };

  recordStep('Compute the determinant of the coefficient matrix A.', matrixA);

  for (let i = 0; i < n; i++) {
    const replaced = matrixA.map((row, rowIdx) => row.map((val, colIdx) => (colIdx === i ? vectorB[rowIdx] : val)));
    // Use a distinct name so this local value does not shadow the helper function below.
    const determinantForColumn = det(replaced);
    solution.push(determinantForColumn / determinantA);
    recordStep(`Replace column ${i + 1} of A with vector B and compute the determinant for x${i + 1}.`, replaced, i);
  }

  return {
    solution,
    steps,
    substitutionSteps: [],
    decompositionSteps: [],
    forwardSteps: [],
    backwardSteps: [],
  };
}

function det(matrix) {
  const n = matrix.length;

  if (n === 1) {
    return matrix[0][0];
  }

  if (n === 2) {
    return matrix[0][0] * matrix[1][1] - matrix[0][1] * matrix[1][0];
  }

  let total = 0;
  for (let col = 0; col < n; col++) {
    const minor = [];
    for (let i = 1; i < n; i++) {
      const rowVals = [];
      for (let j = 0; j < n; j++) {
        if (j === col) continue;
        rowVals.push(matrix[i][j]);
      }
      minor.push(rowVals);
    }
    const sign = col % 2 === 0 ? 1 : -1;
    // Keep the recursive helper call unambiguous and avoid any shadowing edge cases.
    total += sign * matrix[0][col] * det(minor);
  }
  return total;
}
