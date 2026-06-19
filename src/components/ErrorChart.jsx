import React, { useEffect, useRef, useState } from 'react';
import Plotly from 'plotly.js-dist-min';
import { AreaChart, Eye } from 'lucide-react';

export default function ErrorChart({ iterations }) {
  const chartRef = useRef(null);
  const [useLogScale, setUseLogScale] = useState(true);

  useEffect(() => {
    if (!chartRef.current || !iterations || iterations.length <= 1) return;

    // Extract iterations data
    // iterations: Array of { iteration, values, errors: { absolute, relative, approximate } }
    const xValues = iterations.map(item => item.iteration);
    const absErrors = iterations.map(item => item.errors.absolute);
    const relErrors = iterations.map(item => item.errors.relative);
    const approxErrors = iterations.map(item => item.errors.approximate);

    const data = [
      {
        x: xValues,
        y: absErrors,
        type: 'scatter',
        mode: 'lines+markers',
        name: 'Absolute Error (||X_k - X_true||)',
        line: { color: '#2563EB', width: 2.5 },
        marker: { size: 5 }
      },
      {
        x: xValues,
        y: relErrors,
        type: 'scatter',
        mode: 'lines+markers',
        name: 'Relative Error',
        line: { color: '#EC4899', width: 2 },
        marker: { size: 4 }
      },
      {
        x: xValues,
        y: approxErrors,
        type: 'scatter',
        mode: 'lines+markers',
        name: 'Approximate Error (||X_k - X_{k-1}||)',
        line: { color: '#F59E0B', width: 2, dash: 'dash' },
        marker: { size: 4 }
      }
    ];

    const layout = {
      title: {
        text: 'Error Convergence History',
        font: { family: 'system-ui, sans-serif', size: 15, weight: 'bold', color: '#1E293B' }
      },
      xaxis: {
        title: 'Iteration (k)',
        gridcolor: '#F1F5F9',
        font: { family: 'system-ui' }
      },
      yaxis: {
        title: 'Error Magnitude',
        type: useLogScale ? 'log' : 'linear',
        gridcolor: '#F1F5F9',
        zerolinecolor: '#CBD5E1',
        font: { family: 'system-ui' }
      },
      legend: {
        orientation: 'h',
        y: -0.25,
        x: 0.5,
        xanchor: 'center'
      },
      margin: { l: 60, r: 20, t: 40, b: 60 },
      plot_bgcolor: 'white',
      paper_bgcolor: 'white',
      hovermode: 'x unified'
    };

    const config = {
      responsive: true,
      displayModeBar: false,
    };

    Plotly.newPlot(chartRef.current, data, layout, config);

    return () => {
      if (chartRef.current) {
        Plotly.purge(chartRef.current);
      }
    };
  }, [iterations, useLogScale]);

  return (
    <div className="bg-white rounded-2xl border border-slate-200 shadow-sm p-6 flex flex-col h-full">
      <div className="flex items-center justify-between gap-4 mb-4 pb-1">
        <div className="flex items-center gap-2">
          <AreaChart className="w-5 h-5 text-blue-600" />
          <h3 className="font-semibold text-slate-800 text-base">Error Convergence Curve</h3>
        </div>

        {/* Toggle linear/log scale */}
        <button
          type="button"
          onClick={() => setUseLogScale(!useLogScale)}
          className="flex items-center gap-1.5 px-3 py-1.5 bg-slate-100 hover:bg-slate-200/80 text-slate-600 rounded-lg text-xs font-semibold transition-all shadow-sm"
        >
          <Eye className="w-3.5 h-3.5" />
          Scale: {useLogScale ? 'Logarithmic' : 'Linear'}
        </button>
      </div>

      {/* Plot container */}
      <div className="flex-1 w-full min-h-[300px]" ref={chartRef}></div>

      <div className="mt-3 text-xs text-slate-400 text-center leading-normal">
        Approximate error represents consecutive update distance. A logarithmic vertical axis visualizes exponential convergence as a straight diagonal line.
      </div>
    </div>
  );
}
