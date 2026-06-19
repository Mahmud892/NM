import React from 'react';
import { CheckCircle2, XCircle, RefreshCw, HelpCircle } from 'lucide-react';

export default function ValidationPanel({ matrixA, vectorB, solution }) {
  if (!matrixA || !vectorB || !solution) return null;

  const n = matrixA.length;
  
  // Calculate residuals for each row
  const validationRows = matrixA.map((row, i) => {
    let computedVal = 0;
    const substitutionTerms = [];
    
    row.forEach((coef, j) => {
      const sol = solution[j];
      computedVal += coef * sol;
      substitutionTerms.push(`(${coef.toFixed(3)} × ${sol.toFixed(3)})`);
    });

    const targetVal = vectorB[i];
    const residual = Math.abs(computedVal - targetVal);
    const isValid = residual < 1e-4; // threshold for precision

    return {
      rowIndex: i + 1,
      equationStr: row.map((coef, j) => `${coef.toFixed(2)}·x${j+1}`).join(' + '),
      substitutionStr: substitutionTerms.join(' + '),
      computedVal,
      targetVal,
      residual,
      isValid
    };
  });

  const maxResidual = Math.max(...validationRows.map(r => r.residual));
  const overallValid = maxResidual < 1e-4;

  return (
    <div className="bg-white rounded-2xl border border-slate-200 shadow-sm p-6 transition-all duration-300">
      
      {/* Header */}
      <div className="flex items-center justify-between gap-4 mb-5 pb-4 border-b border-slate-100">
        <div className="flex items-center gap-2.5">
          <div className="p-2 bg-slate-100 text-slate-700 rounded-lg">
            <RefreshCw className="w-5 h-5" />
          </div>
          <div>
            <h3 className="font-semibold text-slate-800 text-base">Solution Back-Substitution</h3>
            <p className="text-xs text-slate-500">Substituting computed values back into AX = B</p>
          </div>
        </div>

        {/* Global Status badge */}
        <span className={`flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-bold ${
          overallValid
            ? 'bg-emerald-50 border border-emerald-200 text-emerald-600'
            : 'bg-rose-50 border border-rose-200 text-rose-600'
        }`}>
          {overallValid ? (
            <>
              <CheckCircle2 className="w-4 h-4" />
              Verified
            </>
          ) : (
            <>
              <XCircle className="w-4 h-4" />
              Unverified
            </>
          )}
        </span>
      </div>

      {/* Equations list */}
      <div className="space-y-4 mb-5">
        {validationRows.map((row) => (
          <div
            key={`val-row-${row.rowIndex}`}
            className="p-3.5 bg-slate-50 border border-slate-200 rounded-xl flex items-center justify-between gap-4 flex-wrap"
          >
            {/* Equation & Subst */}
            <div className="flex-1 min-w-[280px]">
              <div className="flex items-center gap-2 mb-1.5">
                <span className="text-xs font-bold text-slate-400">EQ {row.rowIndex}:</span>
                <span className="font-mono text-sm font-semibold text-slate-700">
                  {row.equationStr} = {row.targetVal.toFixed(2)}
                </span>
              </div>
              <div className="font-mono text-xs text-slate-500 pl-8 bg-slate-100/50 p-1.5 rounded border border-slate-200/40">
                {row.substitutionStr} = <span className="font-bold text-slate-700">{row.computedVal.toFixed(5)}</span>
              </div>
            </div>

            {/* Calculations and Status */}
            <div className="flex items-center gap-4 text-right">
              <div>
                <span className="block text-[10px] font-bold text-slate-400 uppercase">Residual (L₁ Error)</span>
                <span className="font-mono text-xs font-bold text-slate-600">
                  {row.residual.toExponential(4)}
                </span>
              </div>
              
              <div className="flex-shrink-0">
                {row.isValid ? (
                  <CheckCircle2 className="w-6 h-6 text-emerald-500" />
                ) : (
                  <XCircle className="w-6 h-6 text-rose-500" />
                )}
              </div>
            </div>
          </div>
        ))}
      </div>

      {/* Proof Box */}
      <div className="p-4 bg-blue-50/40 border border-blue-100 rounded-xl flex gap-3 text-slate-600 text-xs">
        <HelpCircle className="w-5 h-5 text-blue-500 flex-shrink-0 mt-0.5" />
        <div>
          <span className="block font-bold text-slate-800 mb-1">Mathematical Proof of Correctness</span>
          We calculate the residual vector <strong className="font-mono">R = B - AX*</strong>. A maximum residual of <strong className="font-mono text-slate-700">{maxResidual.toExponential(4)}</strong> verifies that our solved vector satisfies the linear system equations within double-precision rounding tolerances.
        </div>
      </div>

    </div>
  );
}
