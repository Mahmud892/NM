import React, { useState, useEffect, useRef } from 'react';
import Plotly from 'plotly.js-dist-min';
import { BarChart, Check, RefreshCw, Cpu, Award, Zap, ShieldAlert, Printer, ArrowLeft } from 'lucide-react';

// Solvers
import { solveGaussian } from '../algorithms/gaussian';
import { solveGaussJordan } from '../algorithms/gaussJordan';
import { solveLU } from '../algorithms/lu';
import { solveCholesky } from '../algorithms/cholesky';
import { solveInverse } from '../algorithms/inverse';
import { solveJacobi } from '../algorithms/jacobi';
import { solveGaussSeidel } from '../algorithms/gaussSeidel';
import { solveSOR } from '../algorithms/sor';

// Utilities
import { validateMatrixInput } from '../utils/matrixUtils';
import { triggerPrint } from '../utils/exportUtils';

// Components
import MatrixInput from '../components/MatrixInput';

const normL2 = (v) => Math.sqrt(v.reduce((sum, val) => sum + val * val, 0));

export default function Comparison() {
  const [matrixA, setMatrixA] = useState(null);
  const [vectorB, setVectorB] = useState(null);
  const [results, setResults] = useState([]);
  const [solveError, setSolveError] = useState('');
  const [highlights, setHighlights] = useState(null);

  // Input vs full-width results view
  const [viewPhase, setViewPhase] = useState('input');

  // Plotly chart references
  const timeChartRef = useRef(null);
  const stepChartRef = useRef(null);

  const handleSolve = (parsedA, parsedB) => {
    setMatrixA(parsedA);
    setVectorB(parsedB);
    setSolveError('');
    setResults([]);
    setHighlights(null);

    const validation = validateMatrixInput(parsedA, parsedB);
    if (!validation.isValid) {
      setSolveError(validation.errors.join(' '));
      return;
    }

    const compiledResults = [];

    // Helper to benchmark a solver function
    const runSolver = (name, type, solverFn) => {
      let t0 = performance.now();
      try {
        const out = solverFn();
        let t1 = performance.now();
        const duration = t1 - t0;
        
        // Calculate accuracy L2 residual: ||B - AX||
        let residual = 0;
        const sol = out.solution;
        if (sol) {
          const resVec = parsedA.map((row, i) => {
            const computed = row.reduce((sum, val, idx) => sum + val * sol[idx], 0);
            return parsedB[i] - computed;
          });
          residual = normL2(resVec);
        }

        let stepsCount = 0;
        if (out.steps) stepsCount = out.steps.length;
        if (out.decompositionSteps) stepsCount = out.decompositionSteps.length;
        if (out.iterations) stepsCount = out.iterations.length - 1; // iterations count

        compiledResults.push({
          method: name,
          type: type,
          timeMs: duration,
          steps: stepsCount,
          accuracy: residual,
          status: 'Success',
          error: ''
        });
      } catch (err) {
        compiledResults.push({
          method: name,
          type: type,
          timeMs: 0,
          steps: 0,
          accuracy: 0,
          status: 'Failed',
          error: err.message || 'Solver error'
        });
      }
    };

    // 1. Direct Solvers
    runSolver('Gaussian Elimination', 'Direct', () => solveGaussian(parsedA, parsedB));
    runSolver('Gauss-Jordan Elimination', 'Direct', () => solveGaussJordan(parsedA, parsedB));
    runSolver('LU Decomposition', 'Direct', () => solveLU(parsedA, parsedB));
    
    // Cholesky requires PD check first
    runSolver('Cholesky Decomposition', 'Direct', () => {
      const out = solveCholesky(parsedA, parsedB);
      if (out.isValid === false) throw new Error('Matrix is not symmetric positive-definite.');
      return out;
    });
    
    runSolver('Matrix Inverse Method', 'Direct', () => solveInverse(parsedA, parsedB));

    // 2. Iterative Solvers (Defaults: tolerance = 1e-5, maxIter = 100, omega = 1.25)
    runSolver('Jacobi Method', 'Iterative', () => solveJacobi(parsedA, parsedB, 1e-5, 100));
    runSolver('Gauss-Seidel Method', 'Iterative', () => solveGaussSeidel(parsedA, parsedB, 1e-5, 100));
    runSolver('SOR Method (ω=1.25)', 'Iterative', () => solveSOR(parsedA, parsedB, 1.25, 1e-5, 100));

    setResults(compiledResults);

    // Analyze highlights
    const successful = compiledResults.filter(r => r.status === 'Success');
    if (successful.length > 0) {
      // Fastest: min time
      const fastest = [...successful].sort((a, b) => a.timeMs - b.timeMs)[0];
      // Most Accurate: min L2 residual
      const mostAccurate = [...successful].sort((a, b) => a.accuracy - b.accuracy)[0];
      // Best Iterative: minimum iterations
      const iterative = successful.filter(r => r.type === 'Iterative');
      const bestIterative = iterative.length > 0 
        ? [...iterative].sort((a, b) => a.steps - b.steps)[0]
        : null;

      setHighlights({
        fastest: fastest.method,
        mostAccurate: mostAccurate.method,
        bestIterative: bestIterative ? bestIterative.method : 'N/A'
      });
    }

    setViewPhase('results');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleBackToInput = () => {
    setViewPhase('input');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  // Re-draw graphs when results change
  useEffect(() => {
    if (results.length === 0) return;

    const successful = results.filter(r => r.status === 'Success');
    const methods = successful.map(r => r.method);
    const times = successful.map(r => r.timeMs);
    const steps = successful.map(r => r.steps);

    // 1. Plot Time
    if (timeChartRef.current) {
      const timeData = [{
        x: methods,
        y: times,
        type: 'bar',
        marker: {
          color: times.map((_, idx) => idx % 2 === 0 ? '#2563EB' : '#64748B'),
          opacity: 0.85
        },
        name: 'Solve Time'
      }];
      const timeLayout = {
        title: {
          text: 'Execution Time Comparison (Lower is Better)',
          font: { family: 'system-ui, sans-serif', size: 14, color: '#1E293B', weight: 'bold' }
        },
        xaxis: { tickangle: -20, font: { size: 10 } },
        yaxis: { title: 'Time (Milliseconds)', gridcolor: '#F1F5F9' },
        margin: { l: 50, r: 20, t: 40, b: 80 },
        plot_bgcolor: 'white',
        paper_bgcolor: 'white'
      };
      Plotly.newPlot(timeChartRef.current, timeData, timeLayout, { responsive: true, displayModeBar: false });
    }

    // 2. Plot Steps/Iterations
    if (stepChartRef.current) {
      const stepData = [{
        x: methods,
        y: steps,
        type: 'bar',
        marker: {
          color: successful.map(r => r.type === 'Direct' ? '#4F46E5' : '#10B981'),
          opacity: 0.85
        },
        name: 'Work Complexity'
      }];
      const stepLayout = {
        title: {
          text: 'Steps / Iterations Complexity',
          font: { family: 'system-ui, sans-serif', size: 14, color: '#1E293B', weight: 'bold' }
        },
        xaxis: { tickangle: -20, font: { size: 10 } },
        yaxis: { title: 'Counts', gridcolor: '#F1F5F9' },
        margin: { l: 50, r: 20, t: 40, b: 80 },
        plot_bgcolor: 'white',
        paper_bgcolor: 'white'
      };
      Plotly.newPlot(stepChartRef.current, stepData, stepLayout, { responsive: true, displayModeBar: false });
    }

    return () => {
      if (timeChartRef.current) Plotly.purge(timeChartRef.current);
      if (stepChartRef.current) Plotly.purge(stepChartRef.current);
    };

  }, [results]);

  return (
    <div className="w-full px-4 py-8">
      
      {/* Page Header */}
      <div className="flex items-center justify-between gap-4 mb-8 pb-4 border-b border-slate-200">
        <div>
          <h1 className="text-2xl font-bold text-slate-800">Method Comparison Dashboard</h1>
          <p className="text-sm text-slate-500">Benchmark speed, convergence counts, and residuals across all 8 equation solvers</p>
        </div>
      </div>

      {/* Phase 1: Full-width Input */}
      <div className={`max-w-4xl mx-auto space-y-6 no-print ${viewPhase !== 'input' ? 'hidden' : ''}`}>
          {solveError && (
            <div className="p-4 bg-rose-50 border border-rose-200 rounded-2xl flex items-start gap-3 text-rose-600 text-sm font-medium">
              <ShieldAlert className="w-5 h-5 flex-shrink-0 mt-0.5" />
              <div>
                <span className="block font-bold mb-1">Validation Failure</span>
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
              Benchmark Results
            </span>
          </div>

          {/* Highlights Box */}
          {highlights && (
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 no-print">
              <div className="bg-gradient-to-br from-blue-600 to-blue-700 text-white rounded-2xl p-4 shadow-sm border border-blue-500/20">
                <Zap className="w-5 h-5 text-blue-200 mb-2" />
                <span className="block text-[10px] font-bold text-blue-200 uppercase tracking-wider">Fastest Solver</span>
                <span className="font-bold text-sm tracking-wide">{highlights.fastest}</span>
              </div>

              <div className="bg-gradient-to-br from-emerald-600 to-emerald-700 text-white rounded-2xl p-4 shadow-sm border border-emerald-500/20">
                <Award className="w-5 h-5 text-emerald-200 mb-2" />
                <span className="block text-[10px] font-bold text-emerald-200 uppercase tracking-wider">Most Accurate</span>
                <span className="font-bold text-sm tracking-wide">{highlights.mostAccurate}</span>
              </div>

              <div className="bg-gradient-to-br from-indigo-600 to-indigo-700 text-white rounded-2xl p-4 shadow-sm border border-indigo-500/20">
                <Cpu className="w-5 h-5 text-indigo-200 mb-2" />
                <span className="block text-[10px] font-bold text-indigo-200 uppercase tracking-wider">Best Iterative</span>
                <span className="font-bold text-sm tracking-wide">{highlights.bestIterative}</span>
              </div>
            </div>
          )}

          {/* Results Table */}
          {results.length > 0 && (
            <div className="space-y-6">
              
              {/* Table Card */}
              <div className="bg-white rounded-2xl border border-slate-200 shadow-sm p-6 overflow-hidden">
                <span className="block text-xs font-bold text-slate-400 uppercase tracking-wider mb-4">
                  Multi-Method Performance Matrix
                </span>
                
                <div className="overflow-x-auto border border-slate-100 rounded-xl">
                  <table className="w-full text-left text-xs border-collapse">
                    <thead className="bg-slate-900 text-white font-mono uppercase tracking-wider sticky top-0">
                      <tr>
                        <th className="p-3 border border-slate-800">Method</th>
                        <th className="p-3 border border-slate-800">Class</th>
                        <th className="p-3 border border-slate-800 text-right">Time (ms)</th>
                        <th className="p-3 border border-slate-800 text-center">Steps/Iters</th>
                        <th className="p-3 border border-slate-800">L2 Residual Accuracy</th>
                        <th className="p-3 border border-slate-800 text-center">Status</th>
                      </tr>
                    </thead>
                    <tbody className="font-mono text-slate-600">
                      {results.map((row) => (
                        <tr 
                          key={row.method} 
                          className={`hover:bg-slate-50 border-b border-slate-100 transition-colors ${
                            row.status === 'Failed' ? 'bg-rose-50/35 hover:bg-rose-50/50' : ''
                          }`}
                        >
                          <td className="p-3 font-bold text-slate-800 font-sans border-r border-slate-100">
                            {row.method}
                          </td>
                          <td className="p-3 border-r border-slate-100">
                            <span className={`px-2 py-0.5 rounded text-[10px] font-bold ${
                              row.type === 'Direct' 
                                ? 'bg-indigo-50 border border-indigo-100 text-indigo-700' 
                                : 'bg-emerald-50 border border-emerald-100 text-emerald-700'
                            }`}>
                              {row.type}
                            </span>
                          </td>
                          <td className="p-3 text-right font-semibold text-slate-800 border-r border-slate-100">
                            {row.status === 'Success' ? row.timeMs.toFixed(3) : '-'}
                          </td>
                          <td className="p-3 text-center font-bold text-slate-700 border-r border-slate-100">
                            {row.status === 'Success' ? row.steps : '-'}
                          </td>
                          <td className="p-3 text-slate-600 border-r border-slate-100">
                            {row.status === 'Success' ? row.accuracy.toExponential(4) : '-'}
                          </td>
                          <td className="p-3 text-center">
                            <span className={`px-2.5 py-1 text-[10px] font-bold rounded-lg ${
                              row.status === 'Success'
                                ? 'bg-emerald-100 text-emerald-800'
                                : 'bg-rose-100 text-rose-800'
                            }`}
                                  title={row.error}>
                              {row.status.toUpperCase()}
                            </span>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>

              {/* Side-by-side charts */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div className="bg-white rounded-2xl border border-slate-200 shadow-sm p-4 min-h-[300px]">
                  <div ref={timeChartRef} className="w-full h-full"></div>
                </div>

                <div className="bg-white rounded-2xl border border-slate-200 shadow-sm p-4 min-h-[300px]">
                  <div ref={stepChartRef} className="w-full h-full"></div>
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

    </div>
  );
}
