const deepCopy = (obj) => JSON.parse(JSON.stringify(obj));

export function solveGaussJordan(matrixA, vectorB) {
  const n = matrixA.length;
  const aug = matrixA.map((row, i) => [...row, vectorB[i]]);
  const steps = [];

  const recordStep = (type, description, matrix, activeRow = -1, activeCols = [], highlightPivot = null) => {
    steps.push({
      type,
      description,
      matrix: deepCopy(matrix),
      activeRow,
      activeCols,
      highlightPivot,
    });
  };

  recordStep(
    'init',
    'Initialize augmented matrix [A|B] to start Gauss-Jordan elimination.',
    aug
  );

  for (let k = 0; k < n; k++) {
    // 1. Pivoting
    let maxRow = k;
    let maxVal = Math.abs(aug[k][k]);
    for (let i = k + 1; i < n; i++) {
      if (Math.abs(aug[i][k]) > maxVal) {
        maxVal = Math.abs(aug[i][k]);
        maxRow = i;
      }
    }

    if (maxVal < 1e-12) {
      throw new Error(`Matrix is singular or near-singular (pivot element at column ${k + 1} is too close to zero). Cannot continue.`);
    }

    if (maxRow !== k) {
      const temp = aug[k];
      aug[k] = aug[maxRow];
      aug[maxRow] = temp;
      recordStep(
        'pivot_swap',
        `Swap Row ${k + 1} with Row ${maxRow + 1} for numerical stability.`,
        aug,
        k,
        [k],
        { row: k, col: k }
      );
    }

    // 2. Normalize Pivot Row to make the pivot element 1
    const pivotVal = aug[k][k];
    for (let j = k; j <= n; j++) {
      aug[k][j] = aug[k][j] / pivotVal;
    }
    recordStep(
      'normalize',
      `Normalize Row ${k + 1} by dividing it by the pivot value ${pivotVal.toFixed(4)}: R${k + 1} → R${k + 1} / (${pivotVal.toFixed(4)})`,
      aug,
      k,
      [k, n],
      { row: k, col: k }
    );

    // 3. Eliminate elements in all other rows
    for (let i = 0; i < n; i++) {
      if (i === k) continue;
      const factor = aug[i][k];
      if (Math.abs(factor) < 1e-12) continue; // Already eliminated

      for (let j = k; j <= n; j++) {
        aug[i][j] = aug[i][j] - factor * aug[k][j];
      }

      recordStep(
        'elimination',
        `Eliminate element at Row ${i + 1}, Column ${k + 1}. Row Operation: R${i + 1} → R${i + 1} - (${factor.toFixed(4)}) × R${k + 1}`,
        aug,
        i,
        [k, n],
        { row: k, col: k }
      );
    }
  }

  // The solution is the last column
  const x = aug.map(row => row[n]);

  return {
    solution: x,
    steps: steps,
  };
}
