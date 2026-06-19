import React, { useEffect, useRef } from 'react';
import { Play, Pause, ChevronLeft, ChevronRight, RotateCcw, Clock } from 'lucide-react';

export default function SolverControls({
  currentStep,
  totalSteps,
  isPlaying,
  setIsPlaying,
  onPrev,
  onNext,
  onReset,
  speed, // 'slow' | 'medium' | 'fast'
  setSpeed,
}) {
  const timerRef = useRef(null);

  // Speed mappings in milliseconds
  const speedIntervals = {
    slow: 2200,
    medium: 1200,
    fast: 600,
  };

  useEffect(() => {
    if (isPlaying) {
      timerRef.current = setInterval(() => {
        if (currentStep < totalSteps - 1) {
          onNext();
        } else {
          setIsPlaying(false); // Stop playing when we reach the end
        }
      }, speedIntervals[speed]);
    } else {
      if (timerRef.current) clearInterval(timerRef.current);
    }

    return () => {
      if (timerRef.current) clearInterval(timerRef.current);
    };
  }, [isPlaying, currentStep, totalSteps, speed, onNext, setIsPlaying]);

  return (
    <div className="bg-slate-900 text-white px-6 py-4 rounded-2xl shadow-lg border border-slate-800 flex flex-wrap items-center justify-between gap-4 select-none">
      
      {/* Step Info */}
      <div className="flex items-center gap-3">
        <span className="text-xs font-semibold text-slate-400 uppercase tracking-widest">
          Visualization Progress
        </span>
        <span className="px-2.5 py-1 bg-slate-800 border border-slate-700 rounded-lg text-sm font-mono text-blue-400 font-bold">
          {totalSteps > 0 ? `${currentStep + 1} / ${totalSteps}` : '0 / 0'}
        </span>
      </div>

      {/* Control Buttons */}
      <div className="flex items-center gap-2">
        <button
          type="button"
          onClick={onReset}
          className="p-2.5 text-slate-400 hover:text-white hover:bg-slate-800 rounded-xl transition-all"
          title="Reset to First Step"
        >
          <RotateCcw className="w-5 h-5" />
        </button>

        <button
          type="button"
          onClick={onPrev}
          disabled={currentStep === 0}
          className="p-2.5 text-slate-400 hover:text-white hover:bg-slate-800 disabled:opacity-30 disabled:hover:text-slate-400 disabled:hover:bg-transparent rounded-xl transition-all"
          title="Previous Step"
        >
          <ChevronLeft className="w-5 h-5" />
        </button>

        <button
          type="button"
          onClick={() => setIsPlaying(!isPlaying)}
          disabled={totalSteps <= 1 || currentStep === totalSteps - 1}
          className={`p-3 rounded-xl transition-all ${
            isPlaying
              ? 'bg-amber-500 hover:bg-amber-600 text-slate-950 shadow-amber-500/20'
              : 'bg-blue-600 hover:bg-blue-700 text-white shadow-blue-500/20'
          } shadow-md disabled:opacity-30 disabled:scale-100 active:scale-95`}
          title={isPlaying ? 'Pause Autoplay' : 'Start Autoplay'}
        >
          {isPlaying ? (
            <Pause className="w-5 h-5 fill-slate-950 stroke-none" />
          ) : (
            <Play className="w-5 h-5 fill-white stroke-none" />
          )}
        </button>

        <button
          type="button"
          onClick={onNext}
          disabled={currentStep === totalSteps - 1}
          className="p-2.5 text-slate-400 hover:text-white hover:bg-slate-800 disabled:opacity-30 disabled:hover:text-slate-400 disabled:hover:bg-transparent rounded-xl transition-all"
          title="Next Step"
        >
          <ChevronRight className="w-5 h-5" />
        </button>
      </div>

      {/* Speed Controls */}
      <div className="flex items-center gap-3">
        <div className="flex items-center gap-1.5 text-slate-400 text-xs font-semibold">
          <Clock className="w-4 h-4" />
          Speed:
        </div>
        <div className="flex bg-slate-800 p-0.5 border border-slate-700 rounded-lg">
          {['slow', 'medium', 'fast'].map((s) => (
            <button
              key={s}
              type="button"
              onClick={() => setSpeed(s)}
              className={`px-3 py-1 text-xs font-semibold rounded-md uppercase tracking-wider transition-all ${
                speed === s
                  ? 'bg-blue-600 text-white shadow-sm shadow-blue-500/10'
                  : 'text-slate-400 hover:text-white'
              }`}
            >
              {s}
            </button>
          ))}
        </div>
      </div>

    </div>
  );
}
