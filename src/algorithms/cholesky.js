const deepCopy = (obj) => JSON.parse(JSON.stringify(obj));

export function solveCholesky(matrixA, vectorB) {
  const n = matrixA.length;
  
  // 1. Check Symmetry: A_ij === A_ji
  for (let i = 0; i < n; i++) {
    for (let j = i + 1; j < n; j++) {
      if (Math.abs(matrixA[i][j] - matrixA[j][i]) > 1e-6) {
        return {
          isValid: false,
          errorReason: `Matrix is not symmetric. Element A[${i+1}][${j+1}] (${matrixA[i][j]}) is not equal to A[${j+1}][${i+1}] (${matrixA[j][i]}). Cholesky decomposition requires a symmetric positive-definite matrix.`
        };
      }
    }
  }

  // Initialize L with zeros
  const L = Array.from({ length: n }, () => new Array(n).fill(0));
  const steps = [];

  const recordDecompStep = (description, currentL, activeElement = null) => {
    steps.push({
      phase: 'decomposition',
      description,
      L: deepCopy(currentL),
      LT: deepCopy(currentL[0].map((_, colIndex) => currentL.map(row => row[colIndex]))), // Transpose L
      activeElement, // { row, col }
    });
  };

  recordDecompStep('Initialize lower triangular matrix L with zeros.', L);

  // 2. Cholesky Decomposition
  for (let i = 0; i < n; i++) {
    for (let j = 0; j <= i; j++) {
      let sum = 0;
      const terms = [];
      
      for (let k = 0; k < j; k++) {
        sum += L[i][k] * L[j][k];
        terms.push(`L[${i+1}][${k+1}] × L[${j+1}][${k+1}] (${L[i][k].toFixed(2)} × ${L[j][k].toFixed(2)})`);
      }

      if (i === j) {
        // Diagonal elements
        const valInsideSqrt = matrixA[i][i] - sum;
        if (valInsideSqrt <= 1e-12) {
          return {
            isValid: false,
            errorReason: `Matrix is not positive-definite. At row ${i + 1}, the value inside the square root is non-positive: A[${i+1}][${i+1}] - sum = ${valInsideSqrt.toFixed(4)}. Cholesky decomposition requires a positive-definite matrix.`
          };
        }
        L[i][j] = Math.sqrt(valInsideSqrt);
        
        const termStr = terms.length > 0 ? ` - (${terms.join(' + ')})` : '';
        recordDecompStep(
          `Calculate diagonal L[${i+1}][${j+1}] = √(A[${i+1}][${i+1}]${termStr}) = √(${matrixA[i][i].toFixed(2)} - ${sum.toFixed(2)}) = √(${valInsideSqrt.toFixed(4)}) = ${L[i][j].toFixed(4)}`,
          L,
          { row: i, col: j }
        );
      } else {
        // Off-diagonal elements
        if (Math.abs(L[j][j]) < 1e-12) {
          return {
            isValid: false,
            errorReason: `Division by zero occurred at L[${j+1}][${j+1}] during decomposition. Matrix may not be positive-definite.`
          };
        }
        
        L[i][j] = (matrixA[i][j] - sum) / L[j][j];
        
        const termStr = terms.length > 0 ? ` - (${terms.join(' + ')})` : '';
        recordDecompStep(
          `Calculate L[${i+1}][${j+1}] = (A[${i+1}][${j+1}]${termStr}) / L[${j+1}][${j+1}] = (${matrixA[i][j].toFixed(2)} - ${sum.toFixed(2)}) / ${L[j][j].toFixed(2)} = ${L[i][j].toFixed(4)}`,
          L,
          { row: i, col: j }
        );
      }
    }
  }

  // Create L^T (Transpose of L)
  const LT = L[0].map((_, colIndex) => L.map(row => row[colIndex]));

  // Solve L * Y = B (Forward substitution)
  const y = new Array(n).fill(0);
  const forwardSteps = [];

  for (let i = 0; i < n; i++) {
    let sum = 0;
    const terms = [];
    for (let k = 0; k < i; k++) {
      sum += L[i][k] * y[k];
      terms.push(`L[${i+1}][${k+1}] × y${k+1} (${L[i][k].toFixed(2)} × ${y[k].toFixed(2)})`);
    }
    
    if (Math.abs(L[i][i]) < 1e-12) {
      throw new Error(`Division by zero in Cholesky forward substitution at L[${i+1}][${i+1}].`);
    }
    y[i] = (vectorB[i] - sum) / L[i][i];
    
    const termStr = terms.length > 0 ? ` - [${terms.join(' + ')}]` : '';
    forwardSteps.push({
      variable: `y${i + 1}`,
      value: y[i],
      formula: `y${i + 1} = (B[${i+1}]${termStr}) / L[${i+1}][${i+1}] = (${vectorB[i].toFixed(2)} - ${sum.toFixed(2)}) / ${L[i][i].toFixed(2)}`,
      description: `Solve for y${i + 1} from row ${i + 1} of L matrix.`
    });
  }

  // Solve L^T * X = Y (Backward substitution)
  const x = new Array(n).fill(0);
  const backwardSteps = [];

  for (let i = n - 1; i >= 0; i--) {
    let sum = 0;
    const terms = [];
    for (let k = i + 1; k < n; k++) {
      sum += LT[i][k] * x[k]; // Note: LT[i][k] is same as L[k][i]
      terms.push(`Lᵀ[${i+1}][${k+1}] × x${k+1} (${LT[i][k].toFixed(2)} × ${x[k].toFixed(2)})`);
    }
    
    if (Math.abs(LT[i][i]) < 1e-12) {
      throw new Error(`Division by zero in Cholesky backward substitution at Lᵀ[${i+1}][${i+1}].`);
    }
    x[i] = (y[i] - sum) / LT[i][i];
    
    const termStr = terms.length > 0 ? ` - [${terms.join(' + ')}]` : '';
    backwardSteps.push({
      variable: `x${i + 1}`,
      value: x[i],
      formula: `x${i + 1} = (y${i + 1}${termStr}) / Lᵀ[${i+1}][${i+1}] = (${y[i].toFixed(2)} - ${sum.toFixed(2)}) / ${LT[i][i].toFixed(2)}`,
      description: `Solve for x${i + 1} from row ${i + 1} of Lᵀ matrix.`
    });
  }

  return {
    isValid: true,
    L,
    LT,
    decompositionSteps: steps,
    forwardSteps,
    backwardSteps,
    solution: x,
  };
}
