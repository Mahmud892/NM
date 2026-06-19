import React, { useState } from 'react';
import { Info, ArrowLeft, Printer, AlertTriangle, Settings, HelpCircle, BarChart2 } from 'lucide-react';

// Solvers
import { solveJacobi } from '../algorithms/jacobi';
import { solveGaussSeidel } from '../algorithms/gaussSeidel';
import { solveSOR } from '../algorithms/sor';

// Utilities
import { analyzeMatrixProperties, validateMatrixInput } from '../utils/matrixUtils';
import { triggerPrint } from '../utils/exportUtils';

// Components
import MatrixInput from '../components/MatrixInput';
import ConvergencePanel from '../components/ConvergencePanel';
import ResultCard from '../components/ResultCard';
import ValidationPanel from '../components/ValidationPanel';
import ErrorChart from '../components/ErrorChart';
import EquationPlotter from '../components/EquationPlotter';
import MethodInfoModal from '../components/MethodInfoModal';

export default function IterativeWorkspace() {
  const [selectedMethod, setSelectedMethod] = useState('gaussseidel');
  const [matrixA, setMatrixA] = useState(null);
  const [vectorB, setVectorB] = useState(null);

  // Iterative parameters
  const [tolerance, setTolerance] = useState(1e-5);
  const [maxIterations, setMaxIterations] = useState(100);
  const [omega, setOmega] = useState(1.25); // SOR relaxation factor

  // Result states
  const [solverResult, setSolverResult] = useState(null);
  const [matrixProps, setMatrixProps] = useState(null);
  const [solveError, setSolveError] = useState('');
  const [solveTimeMs, setSolveTimeMs] = useState(0);

  // Background comparisons
  const [comparisonStats, setComparisonStats] = useState(null);

  // Docs modal
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [modalMethod, setModalMethod] = useState('');

  // Input vs full-width results view
  const [viewPhase, setViewPhase] = useState('input');

  const handleSolve = (parsedA, parsedB) => {
    setMatrixA(parsedA);
    setVectorB(parsedB);
    setSolveError('');
    setSolverResult(null);
    setComparisonStats(null);

    const t0 = performance.now();
    try {
      // 1. Validation check
      const validation = validateMatrixInput(parsedA, parsedB);
      if (!validation.isValid) {
        setSolveError(validation.errors.join(' '));
        return;
      }

      // 2. Pre-analyze convergence properties
      const props = analyzeMatrixProperties(parsedA);
      setMatrixProps(props);

      if (props.hasZeroDiagonal) {
        setSolveError('Zero Diagonal Detected: Main diagonal cannot contain zero elements in iterative methods. Swapping rows or using a direct solver is required.');
        return;
      }

      // 3. Solve selected method
      let result = null;
      if (selectedMethod === 'jacobi') {
        result = solveJacobi(parsedA, parsedB, tolerance, maxIterations);
      } else if (selectedMethod === 'gaussseidel') {
        result = solveGaussSeidel(parsedA, parsedB, tolerance, maxIterations);
      } else if (selectedMethod === 'sor') {
        result = solveSOR(parsedA, parsedB, omega, tolerance, maxIterations);
      }

      const t1 = performance.now();
      setSolveTimeMs(t1 - t0);
      setSolverResult(result);

      // 4. Run background iterations comparison for Jacobi, Gauss-Seidel, and SOR on the same system
      try {
        const jacResult = solveJacobi(parsedA, parsedB, tolerance, maxIterations);
        const gsResult = solveGaussSeidel(parsedA, parsedB, tolerance, maxIterations);
        const sorResult = solveSOR(parsedA, parsedB, omega, tolerance, maxIterations);

        setComparisonStats({
          jacobi: {
            converged: jacResult.converged,
            iters: jacResult.iterations.length - 1,
            failed: jacResult.errorReason !== ''
          },
          gaussSeidel: {
            converged: gsResult.converged,
            iters: gsResult.iterations.length - 1,
            failed: gsResult.errorReason !== ''
          },
          sor: {
            converged: sorResult.converged,
            iters: sorResult.iterations.length - 1,
            failed: sorResult.errorReason !== ''
          }
        });
      } catch (e) {
        // Fail silently if comparisons fail due to local division errors
      }

      setViewPhase('results');
      window.scrollTo({ top: 0, behavior: 'smooth' });

    } catch (err) {
      setSolveError(err.message || 'An unexpected computational error occurred.');
    }
  };

  const handleBackToInput = () => {
    setViewPhase('input');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const openDocs = (method) => {
    setModalMethod(method);
    setIsModalOpen(true);
  };

  return (
    <div className="w-full px-4 py-8">
      
      {/* Page Header */}
      <div className="flex items-center justify-between gap-4 mb-8 pb-4 border-b border-slate-200">
        <div>
          <h1 className="text-2xl font-bold text-slate-800">Iterative Solver Workspace</h1>
          <p className="text-sm text-slate-500">Approaching exact systems solutions gradually with detailed errors charting</p>
        </div>

        <button
          type="button"
          onClick={() => openDocs(selectedMethod)}
          className="flex items-center gap-1.5 px-3 py-1.5 bg-slate-100 hover:bg-slate-200/80 text-slate-700 border border-slate-200 rounded-xl text-xs font-semibold transition-all no-print"
        >
          <Info className="w-4 h-4" />
          Method Info
        </button>
      </div>

      {/* Phase 1: Full-width Input */}
      <div className={`max-w-4xl mx-auto space-y-6 no-print ${viewPhase !== 'input' ? 'hidden' : ''}`}>
          
          {/* Algorithm & Iteration config */}
          <div className="bg-white rounded-2xl border border-slate-200 shadow-sm p-6 space-y-5">
            <div className="flex items-center gap-2.5 pb-3 border-b border-slate-100">
              <Settings className="w-5 h-5 text-indigo-600" />
              <h3 className="font-semibold text-slate-800 text-sm">Iterations Configuration</h3>
            </div>

            <div>
              <label className="block text-xs font-bold text-slate-400 uppercase tracking-wider mb-2">
                Solver Algorithm
              </label>
              <select
                value={selectedMethod}
                onChange={(e) => {
                  setSelectedMethod(e.target.value);
                  setSolverResult(null);
                  setSolveError('');
                }}
                className="w-full bg-slate-50 border border-slate-200 rounded-xl p-3 text-sm font-semibold text-slate-700 outline-none focus:border-indigo-500 focus:ring-1 focus:ring-indigo-500 transition-all"
              >
                <option value="jacobi">Jacobi Method</option>
                <option value="gaussseidel">Gauss-Seidel Method</option>
                <option value="sor">Successive Over Relaxation (SOR)</option>
              </select>
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-bold text-slate-400 uppercase tracking-wider mb-2">
                  Tolerance (ε)
                </label>
                <input
                  type="number"
                  step="any"
                  value={tolerance}
                  onChange={(e) => setTolerance(parseFloat(e.target.value) || 1e-5)}
                  className="w-full bg-slate-50 border border-slate-200 rounded-xl p-3 text-xs font-semibold text-slate-700 outline-none focus:border-indigo-500 focus:ring-1 focus:ring-indigo-500 transition-all font-mono"
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-400 uppercase tracking-wider mb-2">
                  Max Iterations
                </label>
                <input
                  type="number"
                  min="5"
                  max="1000"
                  value={maxIterations}
                  onChange={(e) => setMaxIterations(parseInt(e.target.value) || 100)}
                  className="w-full bg-slate-50 border border-slate-200 rounded-xl p-3 text-xs font-semibold text-slate-700 outline-none focus:border-indigo-500 focus:ring-1 focus:ring-indigo-500 transition-all font-mono"
                />
              </div>
            </div>

            {selectedMethod === 'sor' && (
              <div>
                <div className="flex justify-between items-center mb-2">
                  <label className="block text-xs font-bold text-slate-400 uppercase tracking-wider">
                    Relaxation Factor (ω)
                  </label>
                  <span className="font-mono text-xs font-bold text-indigo-600 bg-indigo-50 px-2 py-0.5 rounded">
                    {omega.toFixed(2)}
                  </span>
                </div>
                <input
                  type="range"
                  min="0.1"
                  max="1.9"
                  step="0.05"
                  value={omega}
                  onChange={(e) => setOmega(parseFloat(e.target.value))}
                  className="w-full h-1.5 bg-slate-100 rounded-lg appearance-none cursor-pointer accent-indigo-600"
                />
                <span className="block text-[10px] text-slate-400 mt-1.5 leading-normal">
                  Over-relaxation (1 &lt; ω &lt; 2) accelerates convergence. Under-relaxation (ω &lt; 1) stabilizes oscillating matrices.
                </span>
              </div>
            )}
          </div>

          {solveError && (
            <div className="p-4 bg-rose-50 border border-rose-200 rounded-2xl flex items-start gap-3 text-rose-600 text-sm font-medium">
              <AlertTriangle className="w-5 h-5 flex-shrink-0 mt-0.5" />
              <div>
                <span className="block font-bold mb-1">Convergence Failure</span>
                {solveError}
              </div>
            </div>
          )}

          <MatrixInput onSolve={handleSolve} />
      </div>

      {/* Phase 2: Full-width Results */}
      <div className={`max-w-6xl mx-auto space-y-6 ${viewPhase !== 'results' ? 'hidden' : ''}`}>
          <div className="flex items-center justify-between gap-4 no-print">
            <button
              type="button"
              onClick={handleBackToInput}
              className="flex items-center gap-2 px-4 py-2 bg-white hover:bg-slate-50 text-slate-700 border border-slate-200 rounded-xl text-xs font-semibold transition-all shadow-sm"
            >
              <ArrowLeft className="w-4 h-4" />
              Back to Input
            </button>
            <span className="text-xs font-bold text-slate-400 uppercase tracking-wider">
              {selectedMethod === 'jacobi' ? 'Jacobi Method' :
               selectedMethod === 'gaussseidel' ? 'Gauss-Seidel Method' : 'SOR Method'}
            </span>
          </div>

          {/* Convergence Metrics Panel */}
          {matrixProps && solverResult && (
            <ConvergencePanel properties={matrixProps} />
          )}

          {/* Performance Comparison Panel */}
          {comparisonStats && solverResult && (
            <div className="bg-white rounded-2xl border border-slate-200 shadow-sm p-6 no-print">
              <div className="flex items-center gap-2 mb-4 pb-3 border-b border-slate-100">
                <BarChart2 className="w-5 h-5 text-indigo-600" />
                <h3 className="font-semibold text-slate-800 text-base">Convergence Speed Comparison</h3>
              </div>

              <div className="grid grid-cols-3 gap-4 text-center">
                <div className="bg-slate-50 border border-slate-200 rounded-xl p-3.5">
                  <span className="block text-[10px] font-bold text-slate-400 uppercase tracking-wider mb-1">Jacobi</span>
                  <span className={`text-lg font-extrabold font-mono ${
                    comparisonStats.jacobi.failed ? 'text-rose-500' :
                    comparisonStats.jacobi.converged ? 'text-slate-700' : 'text-amber-500'
                  }`}>
                    {comparisonStats.jacobi.failed ? 'FAILED' :
                     comparisonStats.jacobi.converged ? `${comparisonStats.jacobi.iters} iters` : 'DIVERGED'}
                  </span>
                </div>

                <div className="bg-slate-50 border border-slate-200 rounded-xl p-3.5">
                  <span className="block text-[10px] font-bold text-slate-400 uppercase tracking-wider mb-1">Gauss-Seidel</span>
                  <span className={`text-lg font-extrabold font-mono ${
                    comparisonStats.gaussSeidel.failed ? 'text-rose-500' :
                    comparisonStats.gaussSeidel.converged ? 'text-slate-700' : 'text-amber-500'
                  }`}>
                    {comparisonStats.gaussSeidel.failed ? 'FAILED' :
                     comparisonStats.gaussSeidel.converged ? `${comparisonStats.gaussSeidel.iters} iters` : 'DIVERGED'}
                  </span>
                </div>

                <div className="bg-indigo-50/50 border border-indigo-100 rounded-xl p-3.5">
                  <span className="block text-[10px] font-bold text-indigo-800 uppercase tracking-wider mb-1">SOR (ω={omega.toFixed(2)})</span>
                  <span className={`text-lg font-extrabold font-mono ${
                    comparisonStats.sor.failed ? 'text-rose-500' :
                    comparisonStats.sor.converged ? 'text-indigo-600' : 'text-amber-500'
                  }`}>
                    {comparisonStats.sor.failed ? 'FAILED' :
                     comparisonStats.sor.converged ? `${comparisonStats.sor.iters} iters` : 'DIVERGED'}
                  </span>
                </div>
              </div>

              {/* Speed summary notice */}
              {comparisonStats.sor.converged && comparisonStats.gaussSeidel.converged && (
                <div className="mt-3.5 text-xs text-indigo-800 bg-indigo-50 border border-indigo-100 p-3 rounded-xl flex gap-1.5 leading-normal">
                  <Info className="w-4 h-4 flex-shrink-0 text-indigo-500" />
                  <span>
                    {comparisonStats.sor.iters < comparisonStats.gaussSeidel.iters ? (
                      <>
                        SOR successfully accelerated convergence by <strong>{((1 - comparisonStats.sor.iters / comparisonStats.gaussSeidel.iters) * 100).toFixed(1)}%</strong> compared to standard Gauss-Seidel.
                      </>
                    ) : (
                      <>
                        The current relaxation factor ω did not improve on Gauss-Seidel. Adjusting ω closer to the optimal range might increase convergence speeds.
                      </>
                    )}
                  </span>
                </div>
              )}
            </div>
          )}

          {/* Results Board */}
          {solverResult && (
            <div className="space-y-6">
              
              {/* Charts & Graphs */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <ErrorChart iterations={solverResult.iterations} />
                
                {/* 2D geometric intersection for 2x2 systems */}
                {matrixA.length === 2 ? (
                  <EquationPlotter
                    matrixA={matrixA}
                    vectorB={vectorB}
                    solution={solverResult.solution}
                  />
                ) : (
                  <div className="bg-slate-50 border border-slate-200 border-dashed rounded-2xl flex flex-col items-center justify-center p-6 text-center text-slate-400">
                    <BarChart2 className="w-10 h-10 mb-2 opacity-50 text-slate-400" />
                    <span className="font-semibold text-xs text-slate-500 mb-1">Geometric View Disabled</span>
                    <span className="text-[10px] max-w-xs">Plotting of linear systems is geometrically limited to 2-dimensional equations only.</span>
                  </div>
                )}
              </div>

              {/* Output summaries */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <ResultCard
                  methodName={solverResult.method}
                  solution={solverResult.solution}
                  executionTime={solveTimeMs}
                  iterationsCount={solverResult.iterations.length - 1}
                  converged={solverResult.converged}
                  matrixA={matrixA}
                  vectorB={vectorB}
                />

                <ValidationPanel
                  matrixA={matrixA}
                  vectorB={vectorB}
                  solution={solverResult.solution}
                />
              </div>

              {/* Paginated Iterations History Table */}
              <div className="bg-white rounded-2xl border border-slate-200 shadow-sm p-6 overflow-hidden">
                <span className="block text-xs font-bold text-slate-400 uppercase tracking-wider mb-3.5">
                  Complete Iterations History Table
                </span>
                
                <div className="overflow-x-auto max-h-[300px] border border-slate-100 rounded-xl">
                  <table className="w-full text-left text-xs border-collapse">
                    <thead className="bg-slate-900 text-white font-mono sticky top-0 uppercase tracking-wider">
                      <tr>
                        <th className="p-3 text-center border border-slate-800">Iter (k)</th>
                        {Array.from({ length: matrixA.length }).map((_, idx) => (
                          <th key={`head-x-${idx}`} className="p-3 border border-slate-800">x{idx + 1}</th>
                        ))}
                        <th className="p-3 border border-slate-800">Approx Error</th>
                        <th className="p-3 border border-slate-800">Abs Error</th>
                      </tr>
                    </thead>
                    <tbody className="font-mono text-slate-600">
                      {solverResult.iterations.map((row) => (
                        <tr key={`iter-row-${row.iteration}`} className="hover:bg-slate-50 border-b border-slate-100 transition-colors">
                          <td className="p-2.5 text-center font-bold text-slate-800 border-r border-slate-100 bg-slate-50/50">
                            {row.iteration}
                          </td>
                          {row.values.map((v, idx) => (
                            <td key={`val-${row.iteration}-${idx}`} className="p-2.5 border-r border-slate-100">
                              {v.toFixed(6)}
                            </td>
                          ))}
                          <td className="p-2.5 font-semibold text-amber-600 border-r border-slate-100">
                            {row.iteration === 0 ? '-' : row.errors.approximate.toExponential(4)}
                          </td>
                          <td className="p-2.5 font-semibold text-blue-600">
                            {row.errors.absolute.toExponential(4)}
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>

              {/* PDF Print Button */}
              <div className="flex justify-end no-print">
                <button
                  type="button"
                  onClick={triggerPrint}
                  className="flex items-center gap-2 px-5 py-2.5 bg-slate-800 hover:bg-slate-700 text-white font-semibold text-xs rounded-xl shadow-md transition-all duration-300"
                >
                  <Printer className="w-4 h-4" />
                  Print / Export PDF Report
                </button>
              </div>

            </div>
          )}
      </div>

      <MethodInfoModal
        methodKey={modalMethod}
        isOpen={isModalOpen}
        onClose={() => setIsModalOpen(false)}
      />
    </div>
  );
}
