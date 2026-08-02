import { solveGaussian } from './gaussian.js';

// Helper to calculate L2 norm of a vector
const normL2 = (v) => Math.sqrt(v.reduce((sum, val) => sum + val * val, 0));

// Helper to estimate spectral radius of Jacobi iteration matrix: T_J = -D^-1 * (L + U)
export function getJacobiIterationMatrix(A) {
  const n = A.length;
  const T = Array.from({ length: n }, () => new Array(n).fill(0));
  for (let i = 0; i < n; i++) {
    if (Math.abs(A[i][i]) < 1e-12) continue; // Zero diagonal check handled separately
    for (let j = 0; j < n; j++) {
      if (i !== j) {
        T[i][j] = -A[i][j] / A[i][i];
      }
    }
  }
  return T;
}

export function estimateSpectralRadius(T) {
  const n = T.length;
  let x = new Array(n).fill(1);
  let prevNorm = Math.sqrt(n);
  
  // Power method to find dominant eigenvalue magnitude
  for (let iter = 0; iter < 100; iter++) {
    const y = new Array(n).fill(0);
    for (let i = 0; i < n; i++) {
      for (let j = 0; j < n; j++) {
        y[i] += T[i][j] * x[j];
      }
    }
    let norm = normL2(y);
    if (norm < 1e-12) return 0;
    
    for (let i = 0; i < n; i++) {
      x[i] = y[i] / norm;
    }
    
    if (iter > 20 && Math.abs(norm - prevNorm) < 1e-6) {
      return norm;
    }
    prevNorm = norm;
  }
  return prevNorm;
}

export function solveJacobi(matrixA, vectorB, tolerance = 1e-5, maxIterations = 100) {
  const n = matrixA.length;

  // Check diagonal elements for zero
  for (let i = 0; i < n; i++) {
    if (Math.abs(matrixA[i][i]) < 1e-12) {
      throw new Error(`Jacobi method failed. Diagonal element A[${i+1}][${i+1}] is zero. Division by zero is not allowed. Try swapping rows or using a direct method.`);
    }
  }

  // Get true solution to calculate absolute error
  let trueSolution = null;
  try {
    const result = solveGaussian(matrixA, vectorB);
    trueSolution = result.solution;
  } catch (e) {
    // If singular, true solution is not reachable, but we proceed
  }

  // Compute Jacobi iteration matrix and its spectral radius
  const TJ = getJacobiIterationMatrix(matrixA);
  const spectralRadius = estimateSpectralRadius(TJ);

  // Check Diagonal Dominance
  let isDiagonallyDominant = true;
  const dominanceDetails = [];
  for (let i = 0; i < n; i++) {
    const diag = Math.abs(matrixA[i][i]);
    let offDiagSum = 0;
    for (let j = 0; j < n; j++) {
      if (i !== j) offDiagSum += Math.abs(matrixA[i][j]);
    }
    if (diag < offDiagSum) {
      isDiagonallyDominant = false;
    }
    dominanceDetails.push({
      row: i + 1,
      diag,
      offDiagSum,
      isDominant: diag >= offDiagSum
    });
  }

  // Iteration variables
  let x = new Array(n).fill(0); // initial guess x^(0) = 0
  const iterations = [];
  let converged = false;
  let errorReason = '';

  // Initial step record
  const initialErrors = trueSolution ? {
    absolute: normL2(x.map((val, idx) => val - trueSolution[idx])),
    relative: normL2(x.map((val, idx) => val - trueSolution[idx])) / (normL2(trueSolution) || 1),
    approximate: 0
  } : { absolute: 0, relative: 0, approximate: 0 };

  iterations.push({
    iteration: 0,
    values: [...x],
    errors: initialErrors
  });

  for (let k = 1; k <= maxIterations; k++) {
    const nextX = new Array(n).fill(0);
    
    for (let i = 0; i < n; i++) {
      let sum = 0;
      for (let j = 0; j < n; j++) {
        if (i !== j) {
          sum += matrixA[i][j] * x[j];
        }
      }
      nextX[i] = (vectorB[i] - sum) / matrixA[i][i];
    }

    // Error calculations
    const approxErrVec = nextX.map((val, idx) => val - x[idx]);
    const approxError = normL2(approxErrVec);
    
    let absError = 0;
    let relError = 0;
    if (trueSolution) {
      const absErrVec = nextX.map((val, idx) => val - trueSolution[idx]);
      absError = normL2(absErrVec);
      relError = absError / (normL2(trueSolution) || 1);
    }

    iterations.push({
      iteration: k,
      values: [...nextX],
      errors: {
        absolute: absError,
        relative: relError,
        approximate: approxError
      }
    });

    // Check convergence
    if (approxError < tolerance) {
      converged = true;
      x = nextX;
      break;
    }

    // Check divergence (if error grows extremely large)
    if (approxError > 1e10) {
      errorReason = 'Method is diverging. Approximate error exceeded 10^10.';
      break;
    }

    x = nextX;
  }

  return {
    solution: x,
    iterations,
    converged,
    spectralRadius,
    isDiagonallyDominant,
    dominanceDetails,
    errorReason,
    method: 'Jacobi Method'
  };
}
