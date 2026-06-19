import React, { useState, useEffect } from 'react';
import { Trash2, Shuffle, Grid, Play, Info } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';

// Presets to load scenarios immediately
const PRESETS = {
  graphical_2d: {
    name: '2×2 Graphical Demo',
    size: 2,
    A: [
      [2, 1],
      [1, -1]
    ],
    B: [3, 0]
  },
  general_3d: {
    name: '3×3 General Solvable',
    size: 3,
    A: [
      [3, -0.1, -0.2],
      [0.1, 7, -0.3],
      [0.3, -0.2, 10]
    ],
    B: [7.85, -19.3, 71.4]
  },
  diagonally_dominant: {
    name: '3×3 Diagonally Dominant (Iterative)',
    size: 3,
    A: [
      [4, 1, 1],
      [1, 5, 2],
      [1, 2, 4]
    ],
    B: [6, 8, 7]
  },
  symmetric_pd: {
    name: '3×3 Symmetric Positive-Definite (Cholesky)',
    size: 3,
    A: [
      [6, 15, 55],
      [15, 55, 225],
      [55, 225, 979]
    ],
    B: [76, 295, 1259]
  },
  singular: {
    name: '3×3 Singular Matrix (Will Fail)',
    size: 3,
    A: [
      [1, 2, 3],
      [4, 5, 6],
      [7, 8, 9]
    ],
    B: [6, 15, 24]
  }
};

export default function MatrixInput({ onSolve, initialSize = 3, initialA = null, initialB = null }) {
  const [size, setSize] = useState(initialSize);
  const [matrixA, setMatrixA] = useState([]);
  const [vectorB, setVectorB] = useState([]);
  const [validationError, setValidationError] = useState('');

  // Initialize matrix when size changes
  useEffect(() => {
    if (initialA && initialA.length === size && initialB && initialB.length === size) {
      setMatrixA(initialA);
      setVectorB(initialB);
      return;
    }
    resetMatrix(size);
  }, [size]);

  const resetMatrix = (newSize) => {
    const defaultA = Array.from({ length: newSize }, () => new Array(newSize).fill(''));
    const defaultB = new Array(newSize).fill('');
    setMatrixA(defaultA);
    setVectorB(defaultB);
    setValidationError('');
  };

  const handleCellChange = (row, col, value) => {
    const updatedA = matrixA.map((r, rIdx) =>
      r.map((c, cIdx) => (rIdx === row && cIdx === col ? value : c))
    );
    setMatrixA(updatedA);
    setValidationError('');
  };

  const handleVectorChange = (idx, value) => {
    const updatedB = vectorB.map((val, bIdx) => (bIdx === idx ? value : val));
    setVectorB(updatedB);
    setValidationError('');
  };

  const handlePresetSelect = (presetKey) => {
    const preset = PRESETS[presetKey];
    if (preset) {
      // Set all values at once to avoid race conditions
      setSize(preset.size);
      setMatrixA(preset.A.map(row => row.map(val => val.toString())));
      setVectorB(preset.B.map(val => val.toString()));
      setValidationError('');
    }
  };

  const generateRandom = () => {
    // Generate a strictly diagonally dominant matrix to ensure solvable and iterative convergent
    const newA = Array.from({ length: size }, () => new Array(size).fill(0));
    const newB = Array.from({ length: size }, () => (Math.floor(Math.random() * 20) - 10).toString());

    for (let i = 0; i < size; i++) {
      let sum = 0;
      for (let j = 0; j < size; j++) {
        if (i !== j) {
          const val = Math.floor(Math.random() * 10) - 5;
          newA[i][j] = val;
          sum += Math.abs(val);
        }
      }
      // Make it diagonally dominant
      newA[i][i] = sum + Math.floor(Math.random() * 5) + 3;
    }

    setMatrixA(newA.map(row => row.map(val => val.toString())));
    setVectorB(newB);
    setValidationError('');
  };

  const handleClear = () => {
    resetMatrix(size);
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    
    // Parse values to floats
    const parsedA = [];
    const parsedB = [];
    
    for (let i = 0; i < size; i++) {
      const row = [];
      for (let j = 0; j < size; j++) {
        const valStr = matrixA[i][j];
        if (valStr === '' || valStr === undefined || valStr === null) {
          setValidationError(`Cell A[${i+1}][${j+1}] is empty. Please fill all fields.`);
          return;
        }
        const val = parseFloat(valStr);
        if (isNaN(val)) {
          setValidationError(`Cell A[${i+1}][${j+1}] is not a valid number.`);
          return;
        }
        row.push(val);
      }
      parsedA.push(row);

      const bValStr = vectorB[i];
      if (bValStr === '' || bValStr === undefined || bValStr === null) {
        setValidationError(`Vector cell B[${i+1}] is empty.`);
        return;
      }
      const bVal = parseFloat(bValStr);
      if (isNaN(bVal)) {
        setValidationError(`Vector cell B[${i+1}] is not a valid number.`);
        return;
      }
      parsedB.push(bVal);
    }

    setValidationError('');
    onSolve(parsedA, parsedB);
  };

  return (
    <div className="bg-white rounded-2xl shadow-sm border border-slate-200/80 p-6 transition-all duration-300">
      <div className="flex flex-wrap items-center justify-between gap-4 mb-6 pb-4 border-b border-slate-100">
        <div className="flex items-center gap-2.5">
          <div className="p-2 bg-blue-50 text-blue-600 rounded-lg">
            <Grid className="w-5 h-5" />
          </div>
          <div>
            <h3 className="font-semibold text-slate-800 text-lg">System Coefficient Entry</h3>
            <p className="text-xs text-slate-500">Define your matrix dimension and values</p>
          </div>
        </div>

        {/* Size Selection */}
        <div className="flex items-center gap-2">
          <label className="text-sm font-medium text-slate-600">Size:</label>
          <div className="flex bg-slate-100 p-1 rounded-lg">
            {[2, 3, 4, 5].map((s) => (
              <button
                key={s}
                type="button"
                onClick={() => setSize(s)}
                className={`px-3 py-1 text-xs font-semibold rounded-md transition-all ${
                  size === s
                    ? 'bg-white text-blue-600 shadow-sm'
                    : 'text-slate-500 hover:text-slate-800'
                }`}
              >
                {s}×{s}
              </button>
            ))}
            <div className="relative flex items-center px-2 border-l border-slate-200 ml-1">
              <input
                type="number"
                min="2"
                max="20"
                value={size}
                onChange={(e) => {
                  const val = parseInt(e.target.value);
                  if (val >= 2 && val <= 20) setSize(val);
                }}
                className="w-10 bg-transparent text-center text-xs font-semibold text-slate-700 outline-none"
              />
            </div>
          </div>
        </div>
      </div>

      {/* Preset Selector */}
      <div className="mb-6">
        <label className="block text-xs font-semibold text-slate-500 uppercase tracking-wider mb-2">
          Academic Scenarios & Presets
        </label>
        <div className="flex flex-wrap gap-2">
          {Object.keys(PRESETS).map((key) => (
            <button
              key={key}
              type="button"
              onClick={() => handlePresetSelect(key)}
              className="px-3 py-1.5 bg-slate-50 hover:bg-slate-100 text-slate-600 border border-slate-200 rounded-lg text-xs font-medium transition-all"
            >
              {PRESETS[key].name}
            </button>
          ))}
        </div>
      </div>

      <form onSubmit={handleSubmit}>
        {/* Matrix Grids */}
        <div className="overflow-x-auto pb-4 mb-6">
          <div className="flex items-center justify-center gap-6 min-w-max p-2">
            
            {/* Matrix A Input */}
            <div className="flex flex-col items-center">
              <span className="text-xs font-bold text-slate-500 mb-2 uppercase tracking-wide">Matrix A (Coefficient)</span>
              <div 
                className="grid gap-2 p-3 bg-slate-50 border border-slate-200 rounded-xl"
                style={{
                  gridTemplateColumns: `repeat(${size}, minmax(64px, 1fr))`
                }}
              >
                {matrixA.map((row, rIdx) =>
                  row.map((val, cIdx) => (
                    <input
                      key={`a-${rIdx}-${cIdx}`}
                      type="number"
                      step="any"
                      placeholder={`a${rIdx + 1}${cIdx + 1}`}
                      value={val}
                      onChange={(e) => handleCellChange(rIdx, cIdx, e.target.value)}
                      className="w-16 h-12 text-center text-slate-800 bg-white border border-slate-200 rounded-lg shadow-sm focus:border-blue-500 focus:ring-1 focus:ring-blue-500 outline-none transition-all font-mono text-sm [appearance:textfield] [&::-webkit-outer-spin-button]:appearance-none [&::-webkit-inner-spin-button]:appearance-none"
                    />
                  ))
                )}
              </div>
            </div>

            {/* Matrix multiplication visual dot */}
            <div className="flex items-center justify-center text-2xl font-bold text-slate-400 self-end mb-8">
              ×
            </div>

            {/* Unknown Variable Vector X (visual guide) */}
            <div className="flex flex-col items-center">
              <span className="text-xs font-bold text-slate-500 mb-2 uppercase tracking-wide">Vector X</span>
              <div className="grid gap-2 p-3 bg-slate-100/50 border border-dashed border-slate-300 rounded-xl">
                {Array.from({ length: size }).map((_, idx) => (
                  <div
                    key={`x-${idx}`}
                    className="w-12 h-12 flex items-center justify-center bg-white/70 border border-slate-200 rounded-lg font-mono text-slate-500 text-sm font-semibold shadow-sm"
                  >
                    x{idx + 1}
                  </div>
                ))}
              </div>
            </div>

            {/* Equals sign */}
            <div className="flex items-center justify-center text-2xl font-bold text-slate-400 self-end mb-8">
              =
            </div>

            {/* Constant Vector B Input */}
            <div className="flex flex-col items-center">
              <span className="text-xs font-bold text-slate-500 mb-2 uppercase tracking-wide">Vector B (Constant)</span>
              <div className="grid gap-2 p-3 bg-slate-50 border border-slate-200 rounded-xl">
                {vectorB.map((val, idx) => (
                  <input
                    key={`b-${idx}`}
                    type="number"
                    step="any"
                    placeholder={`b${idx + 1}`}
                    value={val}
                    onChange={(e) => handleVectorChange(idx, e.target.value)}
                    className="w-16 h-12 text-center text-slate-800 bg-white border border-slate-200 rounded-lg shadow-sm focus:border-blue-500 focus:ring-1 focus:ring-blue-500 outline-none transition-all font-mono text-sm [appearance:textfield] [&::-webkit-outer-spin-button]:appearance-none [&::-webkit-inner-spin-button]:appearance-none"
                  />
                ))}
              </div>
            </div>

          </div>
        </div>

        {/* Validation Errors */}
        <AnimatePresence>
          {validationError && (
            <motion.div
              initial={{ opacity: 0, y: -10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -10 }}
              className="mb-5 p-3.5 bg-rose-50 border border-rose-200 rounded-xl text-rose-600 text-sm font-medium flex items-start gap-2"
            >
              <Info className="w-5 h-5 flex-shrink-0 mt-0.5" />
              <span>{validationError}</span>
            </motion.div>
          )}
        </AnimatePresence>

        {/* Action Buttons */}
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={generateRandom}
              className="flex items-center gap-1.5 px-4 py-2 text-xs font-semibold text-slate-600 hover:text-slate-800 bg-slate-100 hover:bg-slate-200/80 rounded-xl transition-all shadow-sm"
            >
              <Shuffle className="w-4 h-4" />
              Randomize Solvable
            </button>
            <button
              type="button"
              onClick={handleClear}
              className="flex items-center gap-1.5 px-4 py-2 text-xs font-semibold text-rose-600 hover:bg-rose-50 border border-slate-200 rounded-xl transition-all"
            >
              <Trash2 className="w-4 h-4" />
              Clear fields
            </button>
          </div>

          <button
            type="submit"
            className="flex items-center gap-2 px-6 py-2.5 bg-blue-600 hover:bg-blue-700 text-white font-semibold text-sm rounded-xl transition-all shadow-sm shadow-blue-500/10 hover:shadow-blue-500/20 active:scale-95"
          >
            <Play className="w-4 h-4 fill-white" />
            Solve System
          </button>
        </div>
      </form>
    </div>
  );
}
