const deepCopy = (obj) => JSON.parse(JSON.stringify(obj));

export function solveInverse(matrixA, vectorB) {
  const n = matrixA.length;
  
  // Create augmented matrix [A|I]
  const aug = matrixA.map((row, i) => {
    const identityRow = new Array(n).fill(0);
    identityRow[i] = 1;
    return [...row, ...identityRow];
  });
  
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
    'Augment the coefficient matrix A with the Identity matrix I of the same size to solve for A⁻¹.',
    aug
  );

  // Gauss-Jordan to find A^-1
  for (let k = 0; k < n; k++) {
    // 1. Pivot selection and swapping
    let maxRow = k;
    let maxVal = Math.abs(aug[k][k]);
    for (let i = k + 1; i < n; i++) {
      if (Math.abs(aug[i][k]) > maxVal) {
        maxVal = Math.abs(aug[i][k]);
        maxRow = i;
      }
    }

    if (maxVal < 1e-12) {
      throw new Error(`Matrix is singular or near-singular. Inverse matrix does not exist.`);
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

    // 2. Normalize pivot row
    const pivotVal = aug[k][k];
    for (let j = k; j < 2 * n; j++) {
      aug[k][j] = aug[k][j] / pivotVal;
    }
    recordStep(
      'normalize',
      `Normalize Row ${k + 1} by dividing it by the pivot element ${pivotVal.toFixed(4)}: R${k + 1} → R${k + 1} / (${pivotVal.toFixed(4)})`,
      aug,
      k,
      [k, 2 * n - 1],
      { row: k, col: k }
    );

    // 3. Eliminate columns in other rows
    for (let i = 0; i < n; i++) {
      if (i === k) continue;
      const factor = aug[i][k];
      if (Math.abs(factor) < 1e-12) continue;

      for (let j = k; j < 2 * n; j++) {
        aug[i][j] = aug[i][j] - factor * aug[k][j];
      }

      recordStep(
        'elimination',
        `Eliminate element at Row ${i + 1}, Column ${k + 1}. Row Operation: R${i + 1} → R${i + 1} - (${factor.toFixed(4)}) × R${k + 1}`,
        aug,
        i,
        [k, 2 * n - 1],
        { row: k, col: k }
      );
    }
  }

  // Extract the inverse matrix from the right half of the augmented matrix
  const inverse = aug.map(row => row.slice(n));

  // Perform Matrix-Vector multiplication: X = A^-1 * B
  const x = new Array(n).fill(0);
  const multiplicationSteps = [];

  for (let i = 0; i < n; i++) {
    let sum = 0;
    const terms = [];
    for (let j = 0; j < n; j++) {
      sum += inverse[i][j] * vectorB[j];
      terms.push(`(A⁻¹[${i+1}][${j+1}] × B[${j+1}]) = (${inverse[i][j].toFixed(4)} × ${vectorB[j].toFixed(4)})`);
    }
    x[i] = sum;
    
    multiplicationSteps.push({
      variable: `x${i + 1}`,
      value: x[i],
      formula: `x${i + 1} = ${terms.join(' + ')} = ${sum.toFixed(4)}`,
      description: `Multiply Row ${i + 1} of A⁻¹ by Vector B.`
    });
  }

  return {
    inverse,
    steps, // Gauss-Jordan steps on augmented matrix [A|I]
    multiplicationSteps,
    solution: x,
  };
}
