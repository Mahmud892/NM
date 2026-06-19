import * as math from 'mathjs';
import { getJacobiIterationMatrix, estimateSpectralRadius as estJacobi } from '../algorithms/jacobi';
import { getGaussSeidelIterationMatrix } from '../algorithms/gaussSeidel';

// Validate matrix structure and values
export function validateMatrixInput(matrixA, vectorB) {
  const errors = [];
  const n = matrixA.length;

  if (vectorB.length !== n) {
    errors.push(`Dimension Mismatch: Constant vector B has size ${vectorB.length}, but coefficient matrix A has size ${n}x${n}.`);
  }

  // Check for empty or invalid numbers
  let hasInvalid = false;
  for (let i = 0; i < n; i++) {
    for (let j = 0; j < n; j++) {
      const val = matrixA[i][j];
      if (val === undefined || val === null || isNaN(val) || val === '') {
        hasInvalid = true;
      }
    }
    const bVal = vectorB[i];
    if (bVal === undefined || bVal === null || isNaN(bVal) || bVal === '') {
      hasInvalid = true;
    }
  }

  if (hasInvalid) {
    errors.push('Empty or Invalid Fields: Please ensure all matrix cells contain valid numerical values.');
    return { isValid: false, errors };
  }

  // Check Singularity using math.js determinant
  try {
    const det = math.det(matrixA);
    if (Math.abs(det) < 1e-12) {
      errors.push(`Singular Matrix Detected: The determinant of the coefficient matrix A is approximately 0 (det(A) = ${det.toFixed(6)}). A singular matrix does not have a unique solution.`);
    }
  } catch (e) {
    errors.push('Validation Error: Unable to compute matrix determinant.');
  }

  return {
    isValid: errors.length === 0,
    errors
  };
}

// Check matrix properties
export function analyzeMatrixProperties(matrixA) {
  const n = matrixA.length;

  // 1. Symmetry
  let isSymmetric = true;
  for (let i = 0; i < n; i++) {
    for (let j = i + 1; j < n; j++) {
      if (Math.abs(matrixA[i][j] - matrixA[j][i]) > 1e-6) {
        isSymmetric = false;
        break;
      }
    }
    if (!isSymmetric) break;
  }

  // 2. Positive Definiteness (Sylvester's Criterion: all principal minors must have det > 0)
  let isPositiveDefinite = false;
  if (isSymmetric) {
    isPositiveDefinite = true;
    for (let k = 1; k <= n; k++) {
      // Extract principal minor of order k
      const minor = [];
      for (let i = 0; i < k; i++) {
        minor.push(matrixA[i].slice(0, k));
      }
      try {
        const minorDet = math.det(minor);
        if (minorDet <= 1e-12) {
          isPositiveDefinite = false;
          break;
        }
      } catch (e) {
        isPositiveDefinite = false;
        break;
      }
    }
  }

  // 3. Diagonal Dominance (Strict Diagonal Dominance)
  let isDiagonallyDominant = true;
  const rowDominance = [];
  for (let i = 0; i < n; i++) {
    const diag = Math.abs(matrixA[i][i]);
    let offDiagSum = 0;
    for (let j = 0; j < n; j++) {
      if (i !== j) offDiagSum += Math.abs(matrixA[i][j]);
    }
    const isDominant = diag > offDiagSum;
    if (!isDominant) {
      isDiagonallyDominant = false;
    }
    rowDominance.push({ row: i + 1, diag, offDiagSum, isDominant });
  }

  // 4. Spectral Radii of Iteration Matrices (Jacobi & Gauss-Seidel)
  let jacobiSpectralRadius = null;
  let gsSpectralRadius = null;
  let hasZeroDiagonal = false;

  for (let i = 0; i < n; i++) {
    if (Math.abs(matrixA[i][i]) < 1e-12) {
      hasZeroDiagonal = true;
      break;
    }
  }

  if (!hasZeroDiagonal) {
    try {
      const TJ = getJacobiIterationMatrix(matrixA);
      jacobiSpectralRadius = estJacobi(TJ);
      
      const TGS = getGaussSeidelIterationMatrix(matrixA);
      gsSpectralRadius = estJacobi(TGS);
    } catch (e) {
      // Fail silently, spectral radius remains null
    }
  }

  return {
    isSymmetric,
    isPositiveDefinite,
    isDiagonallyDominant,
    hasZeroDiagonal,
    rowDominance,
    jacobiSpectralRadius,
    gsSpectralRadius
  };
}

// Method Recommendation Engine
export function getRecommendedMethod(matrixA) {
  const props = analyzeMatrixProperties(matrixA);
  
  if (props.isSymmetric && props.isPositiveDefinite) {
    return {
      method: 'Cholesky Decomposition',
      reason: 'The coefficient matrix A is symmetric and positive-definite. Cholesky Decomposition is the optimal direct method as it solves A = L Lᵀ, which is twice as fast and numerically much more stable than Gaussian elimination.',
      badgeColor: 'green'
    };
  }

  if (props.isDiagonallyDominant) {
    return {
      method: 'Gauss-Seidel Method',
      reason: 'The coefficient matrix A is strictly diagonally dominant. This guarantees that iterative methods (Jacobi and Gauss-Seidel) will converge. Gauss-Seidel is recommended because it converges faster than Jacobi by utilizing updated values within the same iteration. Using SOR with a relaxation factor ω ≈ 1.25 can further accelerate convergence.',
      badgeColor: 'green'
    };
  }

  if (props.gsSpectralRadius !== null && props.gsSpectralRadius < 1) {
    return {
      method: 'Successive Over Relaxation (SOR)',
      reason: `The matrix is not diagonally dominant, but the estimated spectral radius of the Gauss-Seidel iteration matrix is ρ(T_GS) = ${props.gsSpectralRadius.toFixed(4)} < 1. This guarantees convergence. SOR is recommended with an optimized relaxation factor ω to minimize the number of iterations.`,
      badgeColor: 'green'
    };
  }

  // Fallback to direct method: LU Decomposition
  return {
    method: 'LU Decomposition',
    reason: 'The coefficient matrix A is a general, non-singular matrix without symmetry or diagonal dominance. LU Decomposition is the most suitable method. It factors the matrix into L and U once, enabling very fast solving for multiple different right-hand side constant vectors B.',
    badgeColor: 'blue'
  };
}
