import React, { useState, useEffect } from 'react';
import { HelpCircle, Info, ArrowLeft, Printer, AlertTriangle, Lightbulb } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';

// Solvers
import { solveGaussian } from '../algorithms/gaussian';
import { solveGaussJordan } from '../algorithms/gaussJordan';
import { solveLU } from '../algorithms/lu';
import { solveCholesky } from '../algorithms/cholesky';
import { solveInverse } from '../algorithms/inverse';

// Utilities
import { getRecommendedMethod, validateMatrixInput, analyzeMatrixProperties } from '../utils/matrixUtils';
import { triggerPrint } from '../utils/exportUtils';

// Components
import MatrixInput from '../components/MatrixInput';
import SolverControls from '../components/SolverControls';
import ResultCard from '../components/ResultCard';
import ValidationPanel from '../components/ValidationPanel';
import MethodInfoModal from '../components/MethodInfoModal';
import EquationPlotter from '../components/EquationPlotter';

export default function DirectWorkspace() {
  const [selectedMethod, setSelectedMethod] = useState('gaussian');
  const [matrixA, setMatrixA] = useState(null);
  const [vectorB, setVectorB] = useState(null);
  const [recommendation, setRecommendation] = useState(null);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [modalMethod, setModalMethod] = useState('');

  // Solving states
  const [solverResult, setSolverResult] = useState(null);
  const [solveError, setSolveError] = useState('');
  const [solvedAt, setSolvedAt] = useState(null); // to measure execution time precisely
  const [solveTimeMs, setSolveTimeMs] = useState(0);

  // Visualization states
  const [currentStepIdx, setCurrentStepIdx] = useState(0);
  const [isPlaying, setIsPlaying] = useState(false);
  const [playSpeed, setPlaySpeed] = useState('medium');

  // Input vs full-width results view
  const [viewPhase, setViewPhase] = useState('input');

  // Trigger analysis when inputs are set
  const handleSolve = (parsedA, parsedB) => {
    setMatrixA(parsedA);
    setVectorB(parsedB);
    setSolveError('');
    setSolverResult(null);
    setIsPlaying(false);
    setCurrentStepIdx(0);

    const t0 = performance.now();
    try {
      // 1. Validation check
      const validation = validateMatrixInput(parsedA, parsedB);
      if (!validation.isValid) {
        setSolveError(validation.errors.join(' '));
        return;
      }

      // 2. Recommend method
      const rec = getRecommendedMethod(parsedA);
      setRecommendation(rec);

      // 3. Solve based on method selected
      let result = null;
      if (selectedMethod === 'gaussian') {
        result = solveGaussian(parsedA, parsedB);
      } else if (selectedMethod === 'gaussjordan') {
        result = solveGaussJordan(parsedA, parsedB);
      } else if (selectedMethod === 'lu') {
        result = solveLU(parsedA, parsedB);
      } else if (selectedMethod === 'cholesky') {
        result = solveCholesky(parsedA, parsedB);
        if (result.isValid === false) {
          setSolveError(result.errorReason);
          return;
        }
      } else if (selectedMethod === 'inverse') {
        result = solveInverse(parsedA, parsedB);
      }

      const t1 = performance.now();
      setSolveTimeMs(t1 - t0);
      setSolverResult(result);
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

  // Compile total visualization steps based on method
  const getVisualizationSteps = () => {
    if (!solverResult) return [];

    if (selectedMethod === 'gaussian') {
      const elimSteps = solverResult.steps.map(s => ({ ...s, phase: 'elimination' }));
      const substSteps = solverResult.substitutionSteps.map((s, idx) => ({
        phase: 'substitution',
        type: 'subst',
        description: s.description,
        formula: s.formula,
        variable: s.variable,
        value: s.value,
        matrix: solverResult.steps[solverResult.steps.length - 1].matrix // keep final upper triangular matrix
      }));
      return [...elimSteps, ...substSteps];
    }

    if (selectedMethod === 'gaussjordan' || selectedMethod === 'inverse') {
      return solverResult.steps.map(s => ({ ...s, phase: 'elimination' }));
    }

    if (selectedMethod === 'lu' || selectedMethod === 'cholesky') {
      const decompSteps = solverResult.decompositionSteps.map(s => ({ ...s, phase: 'decomposition' }));
      const forwardSteps = solverResult.forwardSteps.map(s => ({
        phase: 'forward_subst',
        description: s.description,
        formula: s.formula,
        variable: s.variable,
        value: s.value
      }));
      const backwardSteps = solverResult.backwardSteps.map(s => ({
        phase: 'backward_subst',
        description: s.description,
        formula: s.formula,
        variable: s.variable,
        value: s.value
      }));
      return [...decompSteps, ...forwardSteps, ...backwardSteps];
    }

    return [];
  };

  const steps = getVisualizationSteps();

  // Control hooks
  const handleNext = () => {
    if (currentStepIdx < steps.length - 1) {
      setCurrentStepIdx(currentStepIdx + 1);
    }
  };

  const handlePrev = () => {
    if (currentStepIdx > 0) {
      setCurrentStepIdx(currentStepIdx - 1);
    }
  };

  const handleReset = () => {
    setCurrentStepIdx(0);
    setIsPlaying(false);
  };

  const openDocs = (method) => {
    setModalMethod(method);
    setIsModalOpen(true);
  };

  // Render a single matrix cell
  const renderCell = (val, isRowActive, isColActive, isPivot) => {
    let classes = "w-16 h-12 flex items-center justify-center font-mono text-sm rounded-lg border transition-all duration-300 ";
    
    if (isPivot) {
      classes += "bg-amber-100 border-amber-400 text-amber-950 font-bold ring-2 ring-amber-400/30";
    } else if (isRowActive) {
      classes += "bg-blue-50 border-blue-300 text-blue-900 font-semibold";
    } else {
      classes += "bg-white border-slate-200 text-slate-700";
    }

    return (
      <div className={classes}>
        {val !== undefined && val !== null ? val.toFixed(4) : '0.0000'}
      </div>
    );
  };

  const currentStep = steps[currentStepIdx];

  return (
    <div className="w-full px-4 py-8">
      
      {/* Title block */}
      <div className="flex items-center justify-between gap-4 mb-8 pb-4 border-b border-slate-200">
        <div>
          <h1 className="text-2xl font-bold text-slate-800">Direct Solver Workspace</h1>
          <p className="text-sm text-slate-500">Solve linear systems exactly using matrix factorization and reductions</p>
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
          <div className="bg-white rounded-2xl border border-slate-200/80 p-5 shadow-sm">
            <label className="block text-xs font-bold text-slate-400 uppercase tracking-wider mb-2.5">
              Select Direct Method
            </label>
            <select
              value={selectedMethod}
              onChange={(e) => {
                setSelectedMethod(e.target.value);
                setSolverResult(null);
                setSolveError('');
              }}
              className="w-full bg-slate-50 border border-slate-200 rounded-xl p-3 text-sm font-semibold text-slate-700 outline-none focus:border-blue-500 focus:ring-1 focus:ring-blue-500 transition-all"
            >
              <option value="gaussian">Gaussian Elimination</option>
              <option value="gaussjordan">Gauss-Jordan Elimination</option>
              <option value="lu">LU Decomposition</option>
              <option value="cholesky">Cholesky Decomposition</option>
              <option value="inverse">Matrix Inverse Method</option>
            </select>
          </div>

          {solveError && (
            <div className="p-4 bg-rose-50 border border-rose-200 rounded-2xl flex items-start gap-3 text-rose-600 text-sm font-medium">
              <AlertTriangle className="w-5 h-5 flex-shrink-0 mt-0.5" />
              <div>
                <span className="block font-bold mb-1">Computational Failure</span>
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
              {selectedMethod === 'gaussian' ? 'Gaussian Elimination' :
               selectedMethod === 'gaussjordan' ? 'Gauss-Jordan Elimination' :
               selectedMethod === 'lu' ? 'LU Decomposition' :
               selectedMethod === 'cholesky' ? 'Cholesky Decomposition' : 'Matrix Inverse Method'}
            </span>
          </div>

          {/* Recommendation Banner */}
          {recommendation && solverResult && (
            <div className="p-4 bg-blue-50/50 border border-blue-100 rounded-2xl flex items-start gap-3.5 no-print">
              <Lightbulb className="w-5 h-5 text-blue-500 flex-shrink-0 mt-0.5" />
              <div>
                <span className="block text-xs font-bold text-blue-800 uppercase tracking-wider mb-1">
                  Engine Recommendation
                </span>
                <p className="text-xs text-slate-600 leading-relaxed">
                  We recommend <strong className="text-blue-900">{recommendation.method}</strong> for this matrix. {recommendation.reason}
                </p>
              </div>
            </div>
          )}

          {/* Solver Visualizer Panel */}
          {solverResult && steps.length > 0 && (
            <div className="space-y-6">
              
              {/* Main Visualizer Board */}
              <div className="bg-white border border-slate-200 rounded-2xl shadow-sm p-6 overflow-hidden">
                
                {/* Visualizer header */}
                <div className="flex items-center justify-between gap-4 mb-6 pb-4 border-b border-slate-100">
                  <span className="text-xs font-bold text-slate-400 uppercase tracking-wider">
                    Step-by-Step Numerical Process ({selectedMethod.toUpperCase()})
                  </span>
                  
                  <span className="px-2.5 py-1 bg-blue-50 text-blue-600 font-bold rounded-lg text-xs font-mono">
                    Phase: {currentStep ? currentStep.phase.replace('_', ' ').toUpperCase() : 'INIT'}
                  </span>
                </div>

                {/* Animated Matrix Layouts */}
                <div className="flex flex-col items-center justify-center p-4 bg-slate-50/50 border border-slate-200/60 rounded-xl min-h-[260px] mb-6">
                  {currentStep && (
                    <div className="w-full flex flex-col items-center justify-center">
                      
                      {/* Matrix View depending on the phase */}
                      
                      {/* 1. Elimination Phase (Standard Augmented Matrix View) */}
                      {currentStep.phase === 'elimination' && (
                        <div className="flex items-center gap-3">
                          <div className="grid gap-2 border-l border-r border-slate-400 px-3 py-2"
                               style={{ gridTemplateColumns: `repeat(${currentStep.matrix[0].length - 1}, minmax(64px, 1fr))` }}>
                            {currentStep.matrix.map((row, rIdx) =>
                              row.slice(0, -1).map((val, cIdx) => {
                                const isRowActive = currentStep.activeRow === rIdx;
                                const isColActive = currentStep.activeCols.includes(cIdx);
                                const isPivot = currentStep.highlightPivot && currentStep.highlightPivot.row === rIdx && currentStep.highlightPivot.col === cIdx;
                                return (
                                  <React.Fragment key={`cell-${rIdx}-${cIdx}`}>
                                    {renderCell(val, isRowActive, isColActive, isPivot)}
                                  </React.Fragment>
                                );
                              })
                            )}
                          </div>

                          <div className="w-0.5 h-20 bg-slate-300"></div>

                          <div className="grid gap-2 border-l border-r border-slate-400 px-3 py-2" style={{ gridTemplateColumns: 'repeat(1, minmax(64px, 1fr))' }}>
                            {currentStep.matrix.map((row, rIdx) => {
                              const isRowActive = currentStep.activeRow === rIdx;
                              const val = row[row.length - 1];
                              return (
                                <React.Fragment key={`b-cell-${rIdx}`}>
                                  {renderCell(val, isRowActive, false, false)}
                                </React.Fragment>
                              );
                            })}
                          </div>
                        </div>
                      )}

                      {/* 2. Decomposition Phase (LU or Cholesky Side-by-side matrices) */}
                      {currentStep.phase === 'decomposition' && (
                        <div className="flex flex-wrap items-center justify-center gap-8">
                          
                          {/* L Matrix */}
                          <div className="flex flex-col items-center">
                            <span className="text-xs font-bold text-slate-400 mb-2">Matrix L</span>
                            <div className="grid gap-2 border-l border-r border-slate-400 px-3 py-2"
                                 style={{ gridTemplateColumns: `repeat(${currentStep.L.length}, minmax(60px, 1fr))` }}>
                              {currentStep.L.map((row, rIdx) =>
                                row.map((val, cIdx) => {
                                  const isActive = currentStep.activeL && currentStep.activeL.row === rIdx && currentStep.activeL.col === cIdx;
                                  return (
                                    <React.Fragment key={`l-${rIdx}-${cIdx}`}>
                                      {renderCell(val, false, false, isActive)}
                                    </React.Fragment>
                                  );
                                })
                              )}
                            </div>
                          </div>

                          <div className="text-slate-400 text-lg font-bold">×</div>

                          {/* U or L^T Matrix */}
                          <div className="flex flex-col items-center">
                            <span className="text-xs font-bold text-slate-400 mb-2">
                              {selectedMethod === 'lu' ? 'Matrix U' : 'Matrix Lᵀ'}
                            </span>
                            <div className="grid gap-2 border-l border-r border-slate-400 px-3 py-2"
                                 style={{ gridTemplateColumns: `repeat(${currentStep.U ? currentStep.U.length : currentStep.LT.length}, minmax(60px, 1fr))` }}>
                              {(currentStep.U || currentStep.LT).map((row, rIdx) =>
                                row.map((val, cIdx) => {
                                  const isActive = currentStep.activeU && currentStep.activeU.row === rIdx && currentStep.activeU.col === cIdx;
                                  return (
                                    <React.Fragment key={`u-${rIdx}-${cIdx}`}>
                                      {renderCell(val, false, false, isActive)}
                                    </React.Fragment>
                                  );
                                })
                              )}
                            </div>
                          </div>

                        </div>
                      )}

                      {/* 3. Substitution Phases (Forward substitution, Back substitution, Inverse multiplications) */}
                      {(currentStep.phase === 'substitution' || 
                        currentStep.phase === 'forward_subst' || 
                        currentStep.phase === 'backward_subst') && (
                        <div className="w-full max-w-md bg-white border border-slate-200/80 rounded-xl p-5 shadow-sm text-center">
                          <span className="inline-block px-3 py-1 bg-slate-100 rounded-full font-mono text-xs font-bold text-slate-700 mb-4">
                            Solving: {currentStep.variable}
                          </span>
                          
                          <div className="font-mono text-base font-bold text-slate-800 bg-slate-50 border border-slate-100 p-4 rounded-xl mb-4 overflow-x-auto">
                            {currentStep.formula}
                          </div>

                          <div className="text-sm font-bold text-emerald-600 flex justify-center items-center gap-1.5">
                            Solved: {currentStep.variable} = {currentStep.value.toFixed(6)}
                          </div>
                        </div>
                      )}

                    </div>
                  )}
                </div>

                {/* Step Description */}
                <div className="p-4 bg-blue-50/40 border border-blue-100 rounded-xl text-slate-700 text-sm font-medium">
                  <div className="flex items-start gap-2.5">
                    <div className="mt-0.5 p-1 bg-blue-100 text-blue-700 rounded-md">
                      <HelpCircle className="w-4 h-4" />
                    </div>
                    <div>
                      <span className="block font-bold text-slate-800 mb-0.5">Operation Detail</span>
                      {currentStep ? currentStep.description : ''}
                    </div>
                  </div>
                </div>

              </div>

              {/* Controller Bar */}
              <SolverControls
                currentStep={currentStepIdx}
                totalSteps={steps.length}
                isPlaying={isPlaying}
                setIsPlaying={setIsPlaying}
                onPrev={handlePrev}
                onNext={handleNext}
                onReset={handleReset}
                speed={playSpeed}
                setSpeed={setPlaySpeed}
              />

              {/* Results & Validations */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <ResultCard
                  methodName={
                    selectedMethod === 'gaussian' ? 'Gaussian Elimination' :
                    selectedMethod === 'gaussjordan' ? 'Gauss-Jordan Elimination' :
                    selectedMethod === 'lu' ? 'LU Decomposition' :
                    selectedMethod === 'cholesky' ? 'Cholesky Decomposition' : 'Matrix Inverse Method'
                  }
                  solution={solverResult.solution}
                  executionTime={solveTimeMs}
                  stepsCount={steps.length}
                  matrixA={matrixA}
                  vectorB={vectorB}
                />
                
                <ValidationPanel
                  matrixA={matrixA}
                  vectorB={vectorB}
                  solution={solverResult.solution}
                />
              </div>

              {/* Graphical Visualization (2x2 only) */}
              {matrixA.length === 2 && (
                <EquationPlotter
                  matrixA={matrixA}
                  vectorB={vectorB}
                  solution={solverResult.solution}
                />
              )}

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

      {/* Docs Modal */}
      <MethodInfoModal
        methodKey={modalMethod}
        isOpen={isModalOpen}
        onClose={() => setIsModalOpen(false)}
      />
    </div>
  );
}
