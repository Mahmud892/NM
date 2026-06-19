import React from 'react';
import { Check, AlertTriangle, ShieldCheck, HelpCircle } from 'lucide-react';

export default function ConvergencePanel({ properties }) {
  if (!properties) return null;

  const {
    isDiagonallyDominant,
    rowDominance,
    jacobiSpectralRadius,
    gsSpectralRadius,
    hasZeroDiagonal
  } = properties;

  // Determine convergence safety
  let badgeText = 'Convergence Uncertain';
  let badgeColor = 'amber'; // amber
  let explanation = '';

  if (hasZeroDiagonal) {
    badgeText = 'May Not Converge (Zero Diagonal)';
    badgeColor = 'rose';
    explanation = 'The matrix contains a zero element on its main diagonal. Iterative solvers cannot divide by zero and will fail immediately. Swapping rows or using a direct solver is required.';
  } else if (isDiagonallyDominant) {
    badgeText = 'Likely Convergent (Diagonally Dominant)';
    badgeColor = 'emerald';
    explanation = 'The coefficient matrix A is strictly diagonally dominant. By the Levy-Desplanques theorem, the matrix is non-singular, and Jacobi and Gauss-Seidel methods are mathematically guaranteed to converge for any initial guess.';
  } else if (gsSpectralRadius !== null && gsSpectralRadius < 1) {
    badgeText = 'Likely Convergent (Spectral Radius < 1)';
    badgeColor = 'emerald';
    explanation = `The matrix is not diagonally dominant, but the iteration matrix's spectral radius is ρ(T) = ${gsSpectralRadius.toFixed(4)} < 1. This guarantees that the iteration process will converge to the exact solution.`;
  } else if (gsSpectralRadius !== null && gsSpectralRadius >= 1) {
    badgeText = 'May Not Converge (Spectral Radius ≥ 1)';
    badgeColor = 'rose';
    explanation = `The spectral radius of the iteration matrix is ρ(T) = ${gsSpectralRadius.toFixed(4)} ≥ 1. The iterative approximation error will amplify at each step, leading to divergence. Direct methods should be used instead.`;
  } else {
    badgeText = 'Convergence Uncertain';
    badgeColor = 'amber';
    explanation = 'Matrix diagonal dominance is not met, and the iteration matrix could not be evaluated. Convergence cannot be guaranteed. Proceed with caution.';
  }

  const badgeClasses = {
    emerald: 'bg-emerald-50 border-emerald-200 text-emerald-700',
    amber: 'bg-amber-50 border-amber-200 text-amber-700',
    rose: 'bg-rose-50 border-rose-200 text-rose-700'
  };

  return (
    <div className="bg-white rounded-2xl border border-slate-200 shadow-sm p-6 transition-all duration-300">
      
      {/* Header */}
      <div className="flex items-center justify-between gap-4 mb-5 pb-4 border-b border-slate-100">
        <div className="flex items-center gap-2.5">
          <div className="p-2 bg-slate-100 text-slate-700 rounded-lg">
            <ShieldCheck className="w-5 h-5" />
          </div>
          <div>
            <h3 className="font-semibold text-slate-800 text-base">Convergence Analysis</h3>
            <p className="text-xs text-slate-500">Iterative matrix convergence guarantees</p>
          </div>
        </div>
      </div>

      {/* Badge Banner */}
      <div className={`p-4 border rounded-xl flex items-start gap-3 mb-5 ${badgeClasses[badgeColor]}`}>
        {badgeColor === 'emerald' && <ShieldCheck className="w-5 h-5 flex-shrink-0 mt-0.5" />}
        {badgeColor === 'amber' && <AlertTriangle className="w-5 h-5 flex-shrink-0 mt-0.5" />}
        {badgeColor === 'rose' && <AlertTriangle className="w-5 h-5 flex-shrink-0 mt-0.5" />}
        <div>
          <span className="block font-bold text-sm mb-1">{badgeText}</span>
          <p className="text-xs opacity-90 leading-relaxed">{explanation}</p>
        </div>
      </div>

      {/* Metrics breakdown */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-5">
        
        {/* Diagonal Dominance List */}
        <div className="p-4 bg-slate-50 border border-slate-200 rounded-xl">
          <span className="block text-xs font-bold text-slate-500 uppercase tracking-wider mb-2.5">
            Diagonal Dominance Check
          </span>
          <div className="space-y-1.5 max-h-[160px] overflow-y-auto pr-1">
            {rowDominance.map((row) => (
              <div key={`dom-row-${row.row}`} className="flex items-center justify-between gap-3 text-xs">
                <span className="text-slate-500 font-semibold font-mono">Row {row.row}</span>
                <span className="font-mono text-slate-700">
                  |a_{row.row}{row.row}| ({row.diag.toFixed(2)}) {row.isDominant ? '≥' : '<'} Sum ({row.offDiagSum.toFixed(2)})
                </span>
                <span className={`font-semibold ${row.isDominant ? 'text-emerald-600' : 'text-slate-400'}`}>
                  {row.isDominant ? 'PASSED' : 'FAILED'}
                </span>
              </div>
            ))}
          </div>
        </div>

        {/* Spectral Radius Card */}
        <div className="p-4 bg-slate-50 border border-slate-200 rounded-xl flex flex-col justify-between">
          <div>
            <span className="block text-xs font-bold text-slate-500 uppercase tracking-wider mb-2">
              Spectral Radii (ρ)
            </span>
            <div className="space-y-2">
              <div className="flex justify-between items-center text-xs">
                <span className="text-slate-500">Jacobi iteration matrix ρ(T_J):</span>
                <span className="font-mono font-bold text-slate-700">
                  {jacobiSpectralRadius !== null ? jacobiSpectralRadius.toFixed(4) : 'N/A'}
                </span>
              </div>
              <div className="flex justify-between items-center text-xs">
                <span className="text-slate-500">Gauss-Seidel matrix ρ(T_GS):</span>
                <span className="font-mono font-bold text-slate-700">
                  {gsSpectralRadius !== null ? gsSpectralRadius.toFixed(4) : 'N/A'}
                </span>
              </div>
            </div>
          </div>

          <div className="mt-3 pt-2 border-t border-slate-200 flex gap-1.5 text-[10px] text-slate-500 leading-normal">
            <HelpCircle className="w-3.5 h-3.5 text-slate-400 flex-shrink-0" />
            <span>
              Spectral radius ρ(T) is the largest absolute eigenvalue. Convergence requires ρ(T) &lt; 1.
            </span>
          </div>
        </div>

      </div>

    </div>
  );
}
