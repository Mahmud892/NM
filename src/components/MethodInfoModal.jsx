import React from 'react';
import { X, BookOpen, AlertCircle, Sparkles } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';

const METHOD_DETAILS = {
  gaussian: {
    name: 'Gaussian Elimination',
    definition: 'Gaussian Elimination is a classical direct method for solving systems of linear equations. It performs elementary row operations on the augmented matrix [A|B] to reduce it to an upper triangular form, from which the solution is retrieved via backward substitution.',
    formula: 'A^{(k)}_{ij} = A^{(k-1)}_{ij} - m_{ik} A^{(k-1)}_{kj} \\quad \\text{where } m_{ik} = \\frac{A^{(k-1)}_{ik}}{A^{(k-1)}_{kk}}',
    principle: [
      'Forward Elimination: Augmented matrix rows are multiplied and subtracted to eliminate variables below the main diagonal, forming an upper triangular matrix.',
      'Partial Pivoting: Swaps rows to place the largest numerical entry on the diagonal, reducing round-off errors and avoiding divisions by zero.',
      'Backward Substitution: Evaluates variables sequentially from the bottom row up (x_n, then x_{n-1}, ... down to x_1).'
    ],
    advantages: ['Works on any non-singular linear system.', 'Simple to implement and understand.', 'Numerically stable when using partial pivoting.'],
    disadvantages: ['High computational cost of O(n³) operations.', 'Propagates rounding errors on very large matrices.', 'Does not exploit matrix properties like sparsity or symmetry.'],
    applications: ['General small-to-medium dense linear system solving.', 'Finding determinants of general square matrices.', 'Base algorithm for spline interpolations and FEM.']
  },
  gaussjordan: {
    name: 'Gauss-Jordan Elimination',
    definition: 'An extension of Gaussian elimination where row operations are performed to reduce the augmented matrix [A|B] to Reduced Row Echelon Form (RREF). The identity matrix is created on the left, leaving the solution vector directly on the right.',
    formula: 'E_i \\rightarrow E_i - c \\cdot E_k \\quad \\text{and} \\quad E_k \\rightarrow \\frac{E_k}{a_{kk}}',
    principle: [
      'Normalizes the pivot row to make the diagonal element exactly 1.',
      'Eliminates variables both below AND above the diagonal pivot element, bypassing the need for backward substitution.',
      'Results in the augmented form [I|X] where X is the solution vector.'
    ],
    advantages: ['Bypasses backward substitution; solutions are read directly.', 'Ideal for calculating matrix inverses by augmenting with the Identity matrix [A|I].'],
    disadvantages: ['Requires roughly 50% more arithmetic operations (multiplications/divisions) than Gaussian elimination.', 'Can be less stable without pivoting.'],
    applications: ['Finding the inverse of a matrix.', 'Solving small systems of linear equations in circuit analysis.', 'Academic teaching of row-reduced echelon forms.']
  },
  lu: {
    name: 'LU Decomposition (Doolittle Method)',
    definition: 'LU Decomposition factorizes the coefficient matrix A into a product of a unit lower triangular matrix L and an upper triangular matrix U (A = LU). Once decomposed, the system is solved easily by solving two triangular systems.',
    formula: 'A = L \\cdot U \\implies L(Ux) = B \\implies Ly = B \\text{ and } Ux = y',
    principle: [
      'Factorization: Decompose A into L (with diagonal 1s) and U using Doolittle formulas.',
      'Forward Substitution: Solve the lower triangular system Ly = B to find intermediate vector y.',
      'Backward Substitution: Solve the upper triangular system Ux = y to find the final solution vector x.'
    ],
    advantages: ['Highly efficient for solving multiple systems AX = B with the same A but different B vectors.', 'Determinant calculation is simple: product of diagonal elements of U.'],
    disadvantages: ['Standard Doolittle LU can fail with zero diagonal pivots (requires row pivoting - LUP decomposition).', 'Requires O(n³) operations for decomposition.'],
    applications: ['Structural engineering loads calculations.', 'Solving state-space equations in control engineering.', 'Repeated time-stepping solutions in fluid dynamics.']
  },
  cholesky: {
    name: 'Cholesky Decomposition',
    definition: 'A specialized direct method for symmetric positive-definite matrices. It factors the matrix A into the product of a lower triangular matrix L and its transpose (A = L Lᵀ).',
    formula: 'A = L \\cdot L^T \\implies L_i = \\sqrt{A_{ii} - \\sum_{k=1}^{i-1} L_{ik}^2}',
    principle: [
      'Matrix Validation: Ensure A is symmetric (A = Aᵀ) and positive-definite (eigenvalues > 0).',
      'Decomposition: Computes L elements step-by-step using square-root formulas.',
      'Solve phase: Solve Ly = B, then Lᵀx = y.'
    ],
    advantages: ['Requires half the computation operations and memory storage compared to standard LU decomposition.', 'Extremely stable numerically; pivoting is not required.'],
    disadvantages: ['Strictly limited to symmetric, positive-definite matrices.', 'Requires taking square roots, which can be expensive.'],
    applications: ['Monte Carlo simulations in finance.', 'Linear least-squares optimization problems.', 'Kalman filtering and robotics localization.']
  },
  inverse: {
    name: 'Matrix Inverse Method',
    definition: 'Solves the linear system AX = B by pre-multiplying both sides by the inverse of the coefficient matrix A⁻¹.',
    formula: 'X = A^{-1} \\cdot B',
    principle: [
      'Inversion: Computes the inverse matrix A⁻¹ (typically by Gauss-Jordan on augmented matrix [A|I]).',
      'Multiplication: Multiplies row-by-column the elements of A⁻¹ and vector B.',
      'Yields the final solution vector X.'
    ],
    advantages: ['Directly represents the analytical solution.', 'Useful if the inverse matrix is needed for other physical meanings (e.g. compliance matrix in mechanics).'],
    disadvantages: ['Computational inefficiency: finding the inverse is more expensive than solving directly.', 'Higher susceptibility to round-off errors.'],
    applications: ['Stiffness-to-compliance calculations in mechanics.', 'Solving small systems of equations where A⁻¹ is physical properties.', 'Input-output models in economics (Leontief model).']
  },
  jacobi: {
    name: 'Jacobi Method',
    definition: 'The Jacobi Method is an iterative algorithm for solving diagonally dominant systems. It computes each new approximation of x_i using only the values of x from the PREVIOUS iteration.',
    formula: 'x_i^{(k+1)} = \\frac{1}{a_{ii}} \\left( b_i - \\sum_{j \\neq i} a_{ij} x_j^{(k)} \\right)',
    principle: [
      'Starts with an initial guess (usually all zeros).',
      'At each iteration, computes new values for all variables simultaneously using the previous step values.',
      'Stops when the approximate error is below the tolerance threshold.'
    ],
    advantages: ['Highly parallelizable: computations for each variable are independent.', 'Simple convergence conditions (guaranteed if strictly diagonally dominant).'],
    disadvantages: ['Typically slow convergence rate.', 'Can fail completely (diverge) if spectral radius is greater than or equal to 1.'],
    applications: ['Parallel computing and GPU-based solvers.', 'Solving discretized Laplace/Poisson equations in grid systems.', 'Basic thermal distributions models.']
  },
  gaussseidel: {
    name: 'Gauss-Seidel Method',
    definition: 'An improvement over the Jacobi method. It uses the newly computed values of x_j immediately within the current iteration, leading to much faster convergence rates.',
    formula: 'x_i^{(k+1)} = \\frac{1}{a_{ii}} \\left( b_i - \\sum_{j < i} a_{ij} x_j^{(k+1)} - \\sum_{j > i} a_{ij} x_j^{(k)} \\right)',
    principle: [
      'Updates variables sequentially.',
      'As soon as x_i^(k+1) is solved, it is immediately plugged into the right-hand side to solve x_{i+1}^(k+1).',
      'Converges roughly twice as fast as Jacobi for many systems.'
    ],
    advantages: ['Converges faster than the Jacobi method.', 'Requires less memory because variables are updated in-place.'],
    disadvantages: ['Inherently sequential: cannot be parallelized easily because each step depends on previous variables solved.', 'Still slower than direct solvers for small dense matrices.'],
    applications: ['Finite difference simulations in fluid mechanics.', 'Power flow analysis in electrical grid engineering.', 'Solving sparse systems in computer graphics.']
  },
  sor: {
    name: 'Successive Over Relaxation (SOR)',
    definition: 'SOR is an extrapolation of the Gauss-Seidel method. It introduces a relaxation factor ω (omega) to accelerate the convergence. Extrapolating beyond Gauss-Seidel (ω > 1) can dramatically speed up convergence.',
    formula: 'x_i^{(k+1)} = (1 - \\omega) x_i^{(k)} + \\frac{\\omega}{a_{ii}} \\left( b_i - \\sum_{j < i} a_{ij} x_j^{(k+1)} - \\sum_{j > i} a_{ij} x_j^{(k)} \\right)',
    principle: [
      'Applies a weighted average between the current approximation and the Gauss-Seidel prediction.',
      'Optimal relaxation ω is in the range (1, 2) (Over-relaxation) to speed up slow-converging eigenvalues.',
      'Under-relaxation (ω < 1) can be used to stabilize diverging systems.'
    ],
    advantages: ['Accelerates convergence significantly compared to Gauss-Seidel.', 'Extremely efficient for large sparse matrices (like in PDEs) when optimal ω is found.'],
    disadvantages: ['Finding the optimal relaxation factor ω is mathematically challenging and problem-dependent.', 'Sensitive to ω; incorrect choice can lead to divergence.'],
    applications: ['Numerical weather prediction.', 'Subsurface hydrology and groundwater flow modeling.', 'Image processing reconstruction algorithms.']
  }
};

export default function MethodInfoModal({ methodKey, isOpen, onClose }) {
  if (!isOpen || !methodKey) return null;

  const data = METHOD_DETAILS[methodKey.toLowerCase().replace(/[^a-z]/g, '')] || METHOD_DETAILS[methodKey.toLowerCase()];

  if (!data) return null;

  return (
    <AnimatePresence>
      <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-sm no-print">
        <motion.div
          initial={{ opacity: 0, scale: 0.95, y: 15 }}
          animate={{ opacity: 1, scale: 1, y: 0 }}
          exit={{ opacity: 0, scale: 0.95, y: 15 }}
          transition={{ duration: 0.2 }}
          className="bg-white rounded-2xl shadow-2xl border border-slate-200 w-full max-w-2xl overflow-hidden flex flex-col max-h-[85svh]"
        >
          {/* Header */}
          <div className="bg-slate-950 text-white px-6 py-4 flex items-center justify-between">
            <div className="flex items-center gap-2">
              <BookOpen className="w-5 h-5 text-blue-400" />
              <h3 className="font-semibold text-lg">{data.name} Documentation</h3>
            </div>
            <button
              onClick={onClose}
              className="p-1 text-slate-400 hover:text-white rounded-lg hover:bg-slate-800 transition-all"
            >
              <X className="w-5 h-5" />
            </button>
          </div>

          {/* Body */}
          <div className="p-6 overflow-y-auto space-y-6 text-sm text-slate-600 leading-relaxed">
            
            {/* Definition */}
            <div>
              <span className="block text-xs font-bold text-slate-400 uppercase tracking-wider mb-2">Definition</span>
              <p className="bg-slate-50 border border-slate-100 rounded-xl p-4 text-slate-700 italic">
                "{data.definition}"
              </p>
            </div>

            {/* Formula */}
            <div>
              <span className="block text-xs font-bold text-slate-400 uppercase tracking-wider mb-2">Mathematical Formulation</span>
              <div className="bg-slate-900 text-slate-100 font-mono text-center p-4 rounded-xl overflow-x-auto text-xs py-5">
                {data.formula}
              </div>
            </div>

            {/* Principle */}
            <div>
              <span className="block text-xs font-bold text-slate-400 uppercase tracking-wider mb-2.5">Working Principle</span>
              <ul className="space-y-2 pl-4 list-disc marker:text-blue-500">
                {data.principle.map((item, idx) => (
                  <li key={`p-${idx}`} className="pl-1">{item}</li>
                ))}
              </ul>
            </div>

            {/* Pro & Con Grid */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="bg-emerald-50/50 border border-emerald-100 rounded-xl p-4">
                <span className="block text-xs font-bold text-emerald-800 uppercase tracking-wider mb-2">Advantages</span>
                <ul className="space-y-1.5 list-inside list-disc text-emerald-800 text-xs">
                  {data.advantages.map((adv, idx) => (
                    <li key={`adv-${idx}`}>{adv}</li>
                  ))}
                </ul>
              </div>

              <div className="bg-rose-50/50 border border-rose-100 rounded-xl p-4">
                <span className="block text-xs font-bold text-rose-800 uppercase tracking-wider mb-2">Disadvantages</span>
                <ul className="space-y-1.5 list-inside list-disc text-rose-800 text-xs">
                  {data.disadvantages.map((dis, idx) => (
                    <li key={`dis-${idx}`}>{dis}</li>
                  ))}
                </ul>
              </div>
            </div>

            {/* Applications */}
            <div>
              <span className="block text-xs font-bold text-slate-400 uppercase tracking-wider mb-2.5">Academic & Practical Applications</span>
              <div className="flex gap-2.5 text-xs bg-blue-50 border border-blue-100 text-blue-800 p-4 rounded-xl">
                <Sparkles className="w-5 h-5 flex-shrink-0 text-blue-500" />
                <ul className="list-inside list-disc space-y-1">
                  {data.applications.map((app, idx) => (
                    <li key={`app-${idx}`}>{app}</li>
                  ))}
                </ul>
              </div>
            </div>

          </div>

          {/* Footer */}
          <div className="bg-slate-50 px-6 py-3 border-t border-slate-100 flex justify-end">
            <button
              onClick={onClose}
              className="px-4 py-2 bg-slate-900 hover:bg-slate-800 text-white font-semibold text-xs rounded-xl transition-all"
            >
              Close Document
            </button>
          </div>
        </motion.div>
      </div>
    </AnimatePresence>
  );
}
