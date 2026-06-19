import React from 'react';
import { BrowserRouter as Router, Routes, Route, Link, NavLink } from 'react-router-dom';
import { Layers, Grid, BarChart2, BookOpen, Calculator } from 'lucide-react';

// Pages
import Home from './pages/Home';
import DirectWorkspace from './pages/DirectWorkspace';
import IterativeWorkspace from './pages/IterativeWorkspace';
import Comparison from './pages/Comparison';

export default function App() {
  return (
    <Router>
      <div className="min-h-screen bg-slate-50/50 flex flex-col font-sans text-slate-600 antialiased">
        
        {/* Navigation Bar at Top */}
        <header className="sticky top-0 z-40 bg-white/80 backdrop-blur-md border-b border-slate-200/80 no-print">
          <div className="w-full px-4 py-4 flex items-center justify-between gap-4 flex-wrap lg:flex-nowrap">
            
            {/* Logo */}
            <Link to="/" className="flex items-center gap-2.5 hover:opacity-95 transition-all flex-shrink-0">
              <div className="p-2 bg-blue-600 text-white rounded-xl shadow-md shadow-blue-500/10">
                <Calculator className="w-5 h-5" />
              </div>
              <div className="flex flex-col">
                <span className="font-extrabold text-slate-800 text-xs tracking-tight leading-none mb-0.5">
                  LINEAR SYSTEM
                </span>
                <span className="font-semibold text-blue-600 text-[10px] tracking-wider font-mono">
                  SOLVER v1.0
                </span>
              </div>
            </Link>

            {/* Navigation Links */}
            <nav className="flex items-center gap-1 flex-wrap justify-center lg:justify-end">
              <NavLink
                to="/"
                end
                className={({ isActive }) =>
                  `px-3 py-2 text-xs font-bold rounded-lg tracking-wide uppercase transition-all ${
                    isActive
                      ? 'bg-blue-50 text-blue-600'
                      : 'text-slate-500 hover:text-slate-800 hover:bg-slate-50'
                  }`
                }
              >
                Home
              </NavLink>

              <NavLink
                to="/direct"
                className={({ isActive }) =>
                  `flex items-center gap-1.5 px-3 py-2 text-xs font-bold rounded-lg tracking-wide uppercase transition-all whitespace-nowrap ${
                    isActive
                      ? 'bg-blue-50 text-blue-600'
                      : 'text-slate-500 hover:text-slate-800 hover:bg-slate-50'
                  }`
                }
              >
                <Layers className="w-3.5 h-3.5" />
                Direct
              </NavLink>

              <NavLink
                to="/iterative"
                className={({ isActive }) =>
                  `flex items-center gap-1.5 px-3 py-2 text-xs font-bold rounded-lg tracking-wide uppercase transition-all whitespace-nowrap ${
                    isActive
                      ? 'bg-indigo-50 text-indigo-600'
                      : 'text-slate-500 hover:text-slate-800 hover:bg-slate-50'
                  }`
                }
              >
                <Grid className="w-3.5 h-3.5" />
                Iterative
              </NavLink>

              <NavLink
                to="/comparison"
                className={({ isActive }) =>
                  `flex items-center gap-1.5 px-3 py-2 text-xs font-bold rounded-lg tracking-wide uppercase transition-all whitespace-nowrap ${
                    isActive
                      ? 'bg-emerald-50 text-emerald-600'
                      : 'text-slate-500 hover:text-slate-800 hover:bg-slate-50'
                  }`
                }
              >
                <BarChart2 className="w-3.5 h-3.5" />
                Compare
              </NavLink>
            </nav>

          </div>
        </header>

        {/* Academic Print Header (Only visible on browser prints) */}
        <div className="hidden print-only w-full px-6 pt-10 pb-6 border-b-2 border-slate-900 mb-8">
          <div className="flex justify-between items-end">
            <div>
              <h1 className="text-3xl font-extrabold text-slate-900 tracking-tight">
                Linear System Solver Simulation Report
              </h1>
              <p className="text-sm text-slate-500 mt-1 font-semibold">
                Numerical Methods Simulation Laboratory • University Final Year Project
              </p>
            </div>
            <div className="text-right text-xs text-slate-500 font-mono">
              <div>System Model: AX = B</div>
              <div>Report Date: {new Date().toLocaleDateString()}</div>
            </div>
          </div>
        </div>

        {/* Core Content Pages */}
        <main className="flex-1 w-full bg-slate-50/50">
          <Routes>
            <Route path="/" element={<Home />} />
            <Route path="/direct" element={<DirectWorkspace />} />
            <Route path="/iterative" element={<IterativeWorkspace />} />
            <Route path="/comparison" element={<Comparison />} />
          </Routes>
        </main>

        {/* Footer */}
        <footer className="bg-white border-t border-slate-200 py-8 text-center text-xs text-slate-400 no-print">
          <div className="w-full px-4 space-y-2">
            <p className="font-semibold text-slate-500">
              Linear System Solver • Numerical Methods Visualization Platform
            </p>
            <p>
              Designed for Academic Demonstrations, Convergence Studies, and Engineering Analysis.
            </p>
            <p className="text-[10px] text-slate-400 font-mono">
              Copyright © {new Date().getFullYear()} • AX = B Browser Laboratory • Open Source
            </p>
          </div>
        </footer>

      </div>
    </Router>
  );
}
