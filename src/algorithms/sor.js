import { solveGaussian } from './gaussian.js';
import { estimateSpectralRadius } from './jacobi.js';

const normL2 = (v) => Math.sqrt(v.reduce((sum, val) => sum + val * val, 0));

// Compute SOR Iteration Matrix: T_SOR = (D + omega * L)^-1 * ((1 - omega) * D - omega * U)
// We solve (D + omega * L) * Y_j = C_j for each column j of C, where C = (1 - omega) * D - omega * U
export function getSORIterationMatrix(A, omega) {
  const n = A.length;
  const T = Array.from({ length: n }, () => new Array(n).fill(0));
  
  for (let j = 0; j < n; j++) {
    // Construct the j-th column of C
    const bCol = new Array(n).fill(0);
    for (let i = 0; i < n; i++) {
      if (i === j) {
        bCol[i] = (1 - omega) * A[i][i];
      } else if (i < j) {
        bCol[i] = -omega * A[i][j];
      }
    }
    
    // Solve (D + omega * L) * y = bCol using Forward Substitution
    const y = new Array(n).fill(0);
    for (let i = 0; i < n; i++) {
      let sum = 0;
      for (let k = 0; k < i; k++) {
        sum += omega * A[i][k] * y[k]; // strictly lower part L is A[i][k] multiplied by omega
      }
      if (Math.abs(A[i][i]) < 1e-12) {
        y[i] = 0;
      } else {
        y[i] = (bCol[i] - sum) / A[i][i];
      }
    }
    
    // Put y into the j-th column of T
    for (let i = 0; i < n; i++) {
      T[i][j] = y[i];
    }
  }
  
  return T;
}

export function solveSOR(matrixA, vectorB, omega = 1.25, tolerance = 1e-5, maxIterations = 100) {
  const n = matrixA.length;

  // Check diagonal elements
  for (let i = 0; i < n; i++) {
    if (Math.abs(matrixA[i][i]) < 1e-12) {
      throw new Error(`SOR method failed. Diagonal element A[${i+1}][${i+1}] is zero. Division by zero is not allowed.`);
    }
  }

  if (omega <= 0 || omega >= 2) {
    throw new Error(`Relaxation factor omega (ω) must be in the open interval (0, 2) for convergence. Current value is ${omega}.`);
  }

  // Get true solution
  let trueSolution = null;
  try {
    const result = solveGaussian(matrixA, vectorB);
    trueSolution = result.solution;
  } catch (e) {}

  // Compute Iteration Matrix and Spectral Radius
  const TSOR = getSORIterationMatrix(matrixA, omega);
  const spectralRadius = estimateSpectralRadius(TSOR);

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

  let x = new Array(n).fill(0); // Initial guess
  const iterations = [];
  let converged = false;
  let errorReason = '';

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
    const nextX = [...x];

    for (let i = 0; i < n; i++) {
      let sum = 0;
      for (let j = 0; j < n; j++) {
        if (i === j) continue;
        const valueFromPrev = j < i ? nextX[j] : x[j];
        sum += matrixA[i][j] * valueFromPrev;
      }

      const gaussSeidelValue = (vectorB[i] - sum) / matrixA[i][i];
      nextX[i] = (1 - omega) * x[i] + omega * gaussSeidelValue;
    }

    // Errors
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

    if (approxError < tolerance) {
      converged = true;
      x = nextX;
      break;
    }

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
    omega,
    method: 'Successive Over Relaxation (SOR)'
  };
}
