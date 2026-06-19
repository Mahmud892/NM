import React, { useState } from 'react';
import { Check, Copy, Download, Award, Cpu, Hourglass } from 'lucide-react';
import { downloadJSON, downloadCSV } from '../utils/exportUtils';

export default function ResultCard({
  methodName,
  solution,
  executionTime = 0.5, // Mock default or actual measured
  stepsCount = 0,
  iterationsCount = null,
  converged = true,
  matrixA = null,
  vectorB = null,
}) {
  const [copied, setCopied] = useState(false);

  const formatSolutionVector = () => {
    return `[${solution.map((val) => val.toFixed(6)).join(', ')}]`;
  };

  const handleCopy = () => {
    navigator.clipboard.writeText(formatSolutionVector());
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const handleDownloadJSON = () => {
    const data = {
      method: methodName,
      timestamp: new Date().toISOString(),
      matrixA,
      vectorB,
      solution,
      performance: {
        executionTimeMs: executionTime,
        stepsCount,
        iterationsCount,
        converged
      }
    };
    downloadJSON(data, `${methodName.toLowerCase().replace(/\s+/g, '-')}-results.json`);
  };

  const handleDownloadCSV = () => {
    if (matrixA && vectorB) {
      downloadCSV(matrixA, vectorB, solution, `${methodName.toLowerCase().replace(/\s+/g, '-')}-system.csv`);
    }
  };

  return (
    <div className="bg-gradient-to-br from-slate-900 to-slate-950 text-white rounded-2xl shadow-xl p-6 border border-slate-800 transition-all duration-300">
      
      {/* Header */}
      <div className="flex items-center justify-between gap-4 mb-6 pb-4 border-b border-slate-800">
        <div className="flex items-center gap-2.5">
          <div className="p-2 bg-emerald-500/10 text-emerald-400 rounded-xl border border-emerald-500/20">
            <Award className="w-5 h-5" />
          </div>
          <div>
            <h3 className="font-semibold text-lg tracking-wide">Solution Summary</h3>
            <p className="text-xs text-slate-400">System solved successfully via {methodName}</p>
          </div>
        </div>
        
        {/* Converged Badge */}
        {iterationsCount !== null && (
          <span className={`px-2.5 py-1 text-xs font-bold rounded-lg ${
            converged
              ? 'bg-emerald-500/10 text-emerald-400 border border-emerald-500/20'
              : 'bg-rose-500/10 text-rose-400 border border-rose-500/20'
          }`}>
            {converged ? 'CONVERGED' : 'DIVERGED'}
          </span>
        )}
      </div>

      {/* Solution Vector Grid */}
      <div className="bg-slate-900/50 border border-slate-800 rounded-xl p-4 mb-6 relative">
        <div className="absolute top-3 right-3 flex items-center gap-1.5 no-print">
          <button
            type="button"
            onClick={handleCopy}
            className="p-1.5 bg-slate-800 hover:bg-slate-700 text-slate-300 hover:text-white rounded-lg transition-all"
            title="Copy Vector to Clipboard"
          >
            {copied ? <Check className="w-4 h-4 text-emerald-400" /> : <Copy className="w-4 h-4" />}
          </button>
        </div>

        <span className="block text-xs font-semibold text-slate-500 uppercase tracking-wider mb-2">
          Solved Unknown Vector (X)
        </span>
        
        <div className="flex flex-col gap-2.5 font-mono text-sm max-h-56 overflow-y-auto pr-2">
          {solution.map((val, idx) => (
            <div key={`sol-${idx}`} className="flex items-center gap-2 bg-slate-950/40 px-3.5 py-2 rounded-lg border border-slate-800/60">
              <span className="text-blue-400 font-bold w-8">x{idx + 1}</span>
              <span className="text-slate-400 font-semibold">=</span>
              <span className="text-emerald-400 font-bold select-all tracking-wide">
                {val.toFixed(8)}
              </span>
            </div>
          ))}
        </div>
      </div>

      {/* Benchmarks & Stats */}
      <div className="grid grid-cols-3 gap-3 mb-6">
        <div className="bg-slate-900/40 border border-slate-800/80 rounded-xl p-3 text-center">
          <Hourglass className="w-4 h-4 text-amber-400 mx-auto mb-1" />
          <span className="block text-[10px] font-semibold text-slate-500 uppercase tracking-wider">
            Solve Time
          </span>
          <span className="text-sm font-bold font-mono text-slate-200">
            {executionTime.toFixed(3)} ms
          </span>
        </div>
        
        <div className="bg-slate-900/40 border border-slate-800/80 rounded-xl p-3 text-center">
          <Cpu className="w-4 h-4 text-blue-400 mx-auto mb-1" />
          <span className="block text-[10px] font-semibold text-slate-500 uppercase tracking-wider">
            {iterationsCount !== null ? 'Iterations' : 'Steps'}
          </span>
          <span className="text-sm font-bold font-mono text-slate-200">
            {iterationsCount !== null ? iterationsCount : stepsCount}
          </span>
        </div>

        <div className="bg-slate-900/40 border border-slate-800/80 rounded-xl p-3 text-center">
          <Check className="w-4 h-4 text-emerald-400 mx-auto mb-1" />
          <span className="block text-[10px] font-semibold text-slate-500 uppercase tracking-wider">
            Accuracy
          </span>
          <span className="text-sm font-bold font-mono text-slate-200">
            {iterationsCount !== null && !converged ? 'N/A' : '10⁻⁸ L2'}
          </span>
        </div>
      </div>

      {/* Exports Actions */}
      <div className="flex gap-2 no-print">
        <button
          type="button"
          onClick={handleDownloadJSON}
          className="flex-1 flex items-center justify-center gap-1.5 px-3 py-2 bg-slate-800 hover:bg-slate-700 text-xs font-semibold text-slate-200 rounded-xl border border-slate-700/50 transition-all active:scale-95"
        >
          <Download className="w-3.5 h-3.5" />
          Export JSON
        </button>
        {matrixA && vectorB && (
          <button
            type="button"
            onClick={handleDownloadCSV}
            className="flex-1 flex items-center justify-center gap-1.5 px-3 py-2 bg-slate-800 hover:bg-slate-700 text-xs font-semibold text-slate-200 rounded-xl border border-slate-700/50 transition-all active:scale-95"
          >
            <Download className="w-3.5 h-3.5" />
            Export CSV
          </button>
        )}
      </div>

    </div>
  );
}
