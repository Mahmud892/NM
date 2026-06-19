const deepCopy = (obj) => JSON.parse(JSON.stringify(obj));

export function solveGaussian(matrixA, vectorB) {
  const n = matrixA.length;
  // Create augmented matrix [A|B]
  const aug = matrixA.map((row, i) => [...row, vectorB[i]]);
  const steps = [];
  
  // Helper to record a step
  const recordStep = (type, description, matrix, activeRow = -1, activeCols = [], highlightPivot = null) => {
    steps.push({
      type,
      description,
      matrix: deepCopy(matrix),
      activeRow,
      activeCols,
      highlightPivot, // { row, col }
    });
  };

  recordStep(
    'init',
    'Initialize the augmented matrix [A|B] by combining the coefficient matrix A and the constant vector B.',
    aug
  );

  // Forward Elimination
  for (let k = 0; k < n; k++) {
    // 1. Partial Pivoting
    let maxRow = k;
    let maxVal = Math.abs(aug[k][k]);
    for (let i = k + 1; i < n; i++) {
      if (Math.abs(aug[i][k]) > maxVal) {
        maxVal = Math.abs(aug[i][k]);
        maxRow = i;
      }
    }

    if (maxVal < 1e-12) {
      throw new Error(`Matrix is singular or near-singular (pivot value at index (${k + 1},${k + 1}) is too close to zero). Cannot continue.`);
    }

    if (maxRow !== k) {
      // Swap rows k and maxRow
      const temp = aug[k];
      aug[k] = aug[maxRow];
      aug[maxRow] = temp;
      recordStep(
        'pivot_swap',
        `Swap Row ${k + 1} with Row ${maxRow + 1} to place the largest available pivot element |${aug[k][k].toFixed(4)}| on the diagonal.`,
        aug,
        k,
        [k],
        { row: k, col: k }
      );
    } else {
      recordStep(
        'pivot_select',
        `Select diagonal element at (${k + 1}, ${k + 1}) as pivot: ${aug[k][k].toFixed(4)}.`,
        aug,
        k,
        [k],
        { row: k, col: k }
      );
    }

    // 2. Elimination below pivot
    for (let i = k + 1; i < n; i++) {
      const factor = aug[i][k] / aug[k][k];
      
      // Subtract factor * row k from row i
      for (let j = k; j <= n; j++) {
        aug[i][j] = aug[i][j] - factor * aug[k][j];
      }
      
      const factorStr = factor.toFixed(4);
      recordStep(
        'elimination',
        `Eliminate element at Row ${i + 1}, Column ${k + 1}. Row Operation: R${i + 1} → R${i + 1} - (${factorStr}) × R${k + 1}`,
        aug,
        i,
        [k, n],
        { row: k, col: k }
      );
    }
  }

  // Back Substitution
  const x = new Array(n).fill(0);
  const substitutionSteps = [];

  for (let i = n - 1; i >= 0; i--) {
    let sum = 0;
    const details = [];
    for (let j = i + 1; j < n; j++) {
      sum += aug[i][j] * x[j];
      details.push(`(${aug[i][j].toFixed(4)} × ${x[j].toFixed(4)})`);
    }

    if (Math.abs(aug[i][i]) < 1e-12) {
      throw new Error(`Division by zero encountered during back substitution at Row ${i + 1}.`);
    }

    x[i] = (aug[i][n] - sum) / aug[i][i];

    const sumStr = details.length > 0 ? ` - [${details.join(' + ')}]` : '';
    const formulaStr = `x${i + 1} = (${aug[i][n].toFixed(4)}${sumStr}) / ${aug[i][i].toFixed(4)}`;
    
    substitutionSteps.push({
      variable: `x${i + 1}`,
      value: x[i],
      formula: formulaStr,
      description: `Solve for x${i + 1} from Row ${i + 1}: ${aug[i][i].toFixed(4)}x${i + 1}${details.length > 0 ? ' + ...' : ''} = ${aug[i][n].toFixed(4)}`
    });
  }

  // Reverse substitution steps to present them in solving order (x_n, x_{n-1}, ... x_1)
  // Let's keep them in solving order
  return {
    solution: x,
    steps: steps,
    substitutionSteps: substitutionSteps, // order from x_n to x_1
  };
}
