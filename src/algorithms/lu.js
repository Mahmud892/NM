const deepCopy = (obj) => JSON.parse(JSON.stringify(obj));

export function solveLU(matrixA, vectorB) {
  const n = matrixA.length;
  
  // Initialize L as Identity and U as Zeros
  const L = Array.from({ length: n }, (_, i) => 
    Array.from({ length: n }, (_, j) => (i === j ? 1 : 0))
  );
  const U = Array.from({ length: n }, () => new Array(n).fill(0));
  
  const steps = [];

  const recordDecompStep = (description, currentL, currentU, activeL = null, activeU = null) => {
    steps.push({
      phase: 'decomposition',
      description,
      L: deepCopy(currentL),
      U: deepCopy(currentU),
      activeL, // { row, col }
      activeU, // { row, col }
    });
  };

  recordDecompStep('Initialize L matrix as the Identity matrix and U matrix with zeros.', L, U);

  // Doolittle Algorithm
  for (let i = 0; i < n; i++) {
    // 1. Compute elements of U in row i
    for (let j = i; j < n; j++) {
      let sum = 0;
      const terms = [];
      for (let k = 0; k < i; k++) {
        sum += L[i][k] * U[k][j];
        terms.push(`L[${i+1}][${k+1}] × U[${k+1}][${j+1}] (${L[i][k].toFixed(2)} × ${U[k][j].toFixed(2)})`);
      }
      U[i][j] = matrixA[i][j] - sum;
      
      const termStr = terms.length > 0 ? ` - (${terms.join(' + ')})` : '';
      recordDecompStep(
        `Calculate U[${i + 1}][${j + 1}] = A[${i + 1}][${j + 1}]${termStr} = ${matrixA[i][j].toFixed(2)} - ${sum.toFixed(2)} = ${U[i][j].toFixed(4)}`,
        L,
        U,
        null,
        { row: i, col: j }
      );
    }

    // 2. Compute elements of L in column i (below diagonal)
    for (let j = i + 1; j < n; j++) {
      if (Math.abs(U[i][i]) < 1e-12) {
        throw new Error(`LU Decomposition failed. A zero pivot was encountered on the diagonal of U at U[${i + 1}][${i + 1}]. Please ensure the matrix can be decomposed without pivoting.`);
      }
      
      let sum = 0;
      const terms = [];
      for (let k = 0; k < i; k++) {
        sum += L[j][k] * U[k][i];
        terms.push(`L[${j+1}][${k+1}] × U[${k+1}][${i+1}] (${L[j][k].toFixed(2)} × ${U[k][i].toFixed(2)})`);
      }
      
      L[j][i] = (matrixA[j][i] - sum) / U[i][i];
      
      const termStr = terms.length > 0 ? ` - (${terms.join(' + ')})` : '';
      recordDecompStep(
        `Calculate L[${j + 1}][${i + 1}] = (A[${j + 1}][${i + 1}]${termStr}) / U[${i + 1}][${i + 1}] = (${matrixA[j][i].toFixed(2)} - ${sum.toFixed(2)}) / ${U[i][i].toFixed(2)} = ${L[j][i].toFixed(4)}`,
        L,
        U,
        { row: j, col: i },
        null
      );
    }
  }

  // Forward Substitution: L * Y = B
  const y = new Array(n).fill(0);
  const forwardSteps = [];

  for (let i = 0; i < n; i++) {
    let sum = 0;
    const terms = [];
    for (let k = 0; k < i; k++) {
      sum += L[i][k] * y[k];
      terms.push(`L[${i+1}][${k+1}] × y${k+1} (${L[i][k].toFixed(2)} × ${y[k].toFixed(2)})`);
    }
    y[i] = vectorB[i] - sum; // Since L[i][i] is 1
    
    const termStr = terms.length > 0 ? ` - [${terms.join(' + ')}]` : '';
    forwardSteps.push({
      variable: `y${i + 1}`,
      value: y[i],
      formula: `y${i + 1} = B[${i + 1}]${termStr} = ${vectorB[i].toFixed(2)} - ${sum.toFixed(2)}`,
      description: `Solve for y${i + 1} from row ${i + 1} of L matrix.`
    });
  }

  // Backward Substitution: U * X = Y
  const x = new Array(n).fill(0);
  const backwardSteps = [];

  for (let i = n - 1; i >= 0; i--) {
    let sum = 0;
    const terms = [];
    for (let k = i + 1; k < n; k++) {
      sum += U[i][k] * x[k];
      terms.push(`U[${i+1}][${k+1}] × x${k+1} (${U[i][k].toFixed(2)} × ${x[k].toFixed(2)})`);
    }
    
    if (Math.abs(U[i][i]) < 1e-12) {
      throw new Error(`Division by zero encountered during LU back substitution at U[${i + 1}][${i + 1}].`);
    }
    
    x[i] = (y[i] - sum) / U[i][i];
    
    const termStr = terms.length > 0 ? ` - [${terms.join(' + ')}]` : '';
    backwardSteps.push({
      variable: `x${i + 1}`,
      value: x[i],
      formula: `x${i + 1} = (y${i + 1}${termStr}) / U[${i + 1}][${i + 1}] = (${y[i].toFixed(2)} - ${sum.toFixed(2)}) / ${U[i][i].toFixed(2)}`,
      description: `Solve for x${i + 1} from row ${i + 1} of U matrix.`
    });
  }

  return {
    L,
    U,
    decompositionSteps: steps,
    forwardSteps,
    backwardSteps,
    solution: x,
  };
}
