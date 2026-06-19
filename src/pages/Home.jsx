import React from 'react';
import { useNavigate } from 'react-router-dom';
import { ArrowRight, Grid, Zap, Layers, BarChart2 } from 'lucide-react';
import { motion } from 'framer-motion';

export default function Home() {
  const navigate = useNavigate();

  const containerVariants = {
    hidden: { opacity: 0 },
    visible: {
      opacity: 1,
      transition: {
        staggerChildren: 0.15
      }
    }
  };

  const cardVariants = {
    hidden: { opacity: 0, y: 30 },
    visible: { opacity: 1, y: 0, transition: { type: 'spring', stiffness: 100 } }
  };

  return (
    <div className="max-w-6xl mx-auto px-4 py-12 md:py-20 select-none">
      
      {/* Hero Section */}
      <div className="text-center mb-16 md:mb-24">
        <motion.div
          initial={{ opacity: 0, scale: 0.9 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ duration: 0.5 }}
          className="inline-flex items-center gap-2 px-3 py-1.5 bg-blue-50 border border-blue-200 rounded-full text-blue-600 text-xs font-bold mb-6"
        >
          <Zap className="w-3.5 h-3.5 fill-blue-600 stroke-none" />
          Numerical Methods Simulation Platform
        </motion.div>
        
        <motion.h1
          initial={{ opacity: 0, y: -20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6 }}
          className="text-4xl md:text-6xl font-extrabold text-slate-900 tracking-tight mb-6"
        >
          Linear System Solver
        </motion.h1>
        
        <motion.p
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6, delay: 0.1 }}
          className="text-lg md:text-xl text-slate-500 max-w-3xl mx-auto leading-relaxed"
        >
          An interactive engineering simulation laboratory to solve systems of linear equations <span className="font-semibold font-mono text-slate-700">AX = B</span> using Direct and Iterative Numerical Methods.
        </motion.p>
      </div>

      {/* Grid Menu */}
      <motion.div
        variants={containerVariants}
        initial="hidden"
        animate="visible"
        className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8"
      >
        {/* Card 1: Direct Methods */}
        <motion.div
          variants={cardVariants}
          whileHover={{ y: -6, transition: { duration: 0.2 } }}
          className="bg-white rounded-2xl border border-slate-200 p-8 shadow-sm flex flex-col justify-between hover:shadow-md transition-all duration-300"
        >
          <div>
            <div className="w-12 h-12 bg-blue-50 text-blue-600 rounded-xl flex items-center justify-center mb-6">
              <Layers className="w-6 h-6" />
            </div>
            <h2 className="text-xl font-bold text-slate-800 mb-3">Direct Solvers</h2>
            <p className="text-sm text-slate-500 mb-6 leading-relaxed">
              Obtain exact analytical solutions through a finite sequence of matrix factorization and row operations. Best for small-to-medium dense matrices.
            </p>
            <div className="border-t border-slate-100 pt-5 mb-6">
              <span className="block text-xs font-bold text-slate-400 uppercase tracking-wider mb-3">Available Algorithms</span>
              <ul className="space-y-2 text-sm text-slate-600 font-medium font-sans">
                {['Gaussian Elimination', 'Gauss-Jordan Elimination', 'LU Decomposition (Doolittle)', 'Cholesky Decomposition (Symmetric PD)', 'Matrix Inverse Method'].map((method) => (
                  <li key={method} className="flex items-center gap-2">
                    <span className="w-1.5 h-1.5 bg-blue-500 rounded-full"></span>
                    {method}
                  </li>
                ))}
              </ul>
            </div>
          </div>
          <button
            onClick={() => navigate('/direct')}
            className="w-full flex items-center justify-center gap-2 px-5 py-3 bg-blue-600 hover:bg-blue-700 text-white font-semibold rounded-xl text-sm transition-all shadow-sm shadow-blue-500/10 hover:shadow-blue-500/20 active:scale-[0.98]"
          >
            Explore Direct Methods
            <ArrowRight className="w-4 h-4" />
          </button>
        </motion.div>

        {/* Card 2: Iterative Methods */}
        <motion.div
          variants={cardVariants}
          whileHover={{ y: -6, transition: { duration: 0.2 } }}
          className="bg-white rounded-2xl border border-slate-200 p-8 shadow-sm flex flex-col justify-between hover:shadow-md transition-all duration-300"
        >
          <div>
            <div className="w-12 h-12 bg-indigo-50 text-indigo-600 rounded-xl flex items-center justify-center mb-6">
              <Grid className="w-6 h-6" />
            </div>
            <h2 className="text-xl font-bold text-slate-800 mb-3">Iterative Solvers</h2>
            <p className="text-sm text-slate-500 mb-6 leading-relaxed">
              Find approximate solutions gradually through repeated vector updates. Perfect for evaluating matrix convergence, error reduction curves, and diagonal dominance.
            </p>
            <div className="border-t border-slate-100 pt-5 mb-6">
              <span className="block text-xs font-bold text-slate-400 uppercase tracking-wider mb-3">Available Algorithms</span>
              <ul className="space-y-2 text-sm text-slate-600 font-medium font-sans">
                {['Jacobi Method', 'Gauss-Seidel Method', 'Successive Over Relaxation (SOR)'].map((method) => (
                  <li key={method} className="flex items-center gap-2">
                    <span className="w-1.5 h-1.5 bg-indigo-500 rounded-full"></span>
                    {method}
                  </li>
                ))}
              </ul>
            </div>
          </div>
          <button
            onClick={() => navigate('/iterative')}
            className="w-full flex items-center justify-center gap-2 px-5 py-3 bg-indigo-600 hover:bg-indigo-700 text-white font-semibold rounded-xl text-sm transition-all shadow-sm shadow-indigo-500/10 hover:shadow-indigo-500/20 active:scale-[0.98]"
          >
            Explore Iterative Methods
            <ArrowRight className="w-4 h-4" />
          </button>
        </motion.div>

        {/* Card 3: Comparison Dashboard */}
        <motion.div
          variants={cardVariants}
          whileHover={{ y: -6, transition: { duration: 0.2 } }}
          className="bg-white rounded-2xl border border-slate-200 p-8 shadow-sm flex flex-col justify-between hover:shadow-md transition-all duration-300 md:col-span-2 lg:col-span-1"
        >
          <div>
            <div className="w-12 h-12 bg-emerald-50 text-emerald-600 rounded-xl flex items-center justify-center mb-6">
              <BarChart2 className="w-6 h-6" />
            </div>
            <h2 className="text-xl font-bold text-slate-800 mb-3">Comparison Benchmarks</h2>
            <p className="text-sm text-slate-500 mb-6 leading-relaxed">
              Evaluate and compare the execution time, number of iterations, precision, and convergence rates of both direct and iterative solvers on the same linear system.
            </p>
            <div className="border-t border-slate-100 pt-5 mb-6">
              <span className="block text-xs font-bold text-slate-400 uppercase tracking-wider mb-3">Analysis Benchmarks</span>
              <ul className="space-y-2 text-sm text-slate-600 font-medium font-sans">
                {['Solving Time (Milliseconds)', 'Convergence Rate Metrics', 'Comparison Matrix Table', 'Solution Precision Residuals'].map((item) => (
                  <li key={item} className="flex items-center gap-2">
                    <span className="w-1.5 h-1.5 bg-emerald-500 rounded-full"></span>
                    {item}
                  </li>
                ))}
              </ul>
            </div>
          </div>
          <button
            onClick={() => navigate('/comparison')}
            className="w-full flex items-center justify-center gap-2 px-5 py-3 bg-emerald-600 hover:bg-emerald-700 text-white font-semibold rounded-xl text-sm transition-all shadow-sm shadow-emerald-500/10 hover:shadow-emerald-500/20 active:scale-[0.98]"
          >
            Compare Solvers
            <ArrowRight className="w-4 h-4" />
          </button>
        </motion.div>
      </motion.div>
      
    </div>
  );
}
