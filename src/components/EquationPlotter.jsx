import React, { useEffect, useRef } from 'react';
import Plotly from 'plotly.js-dist-min';
import { LineChart } from 'lucide-react';

export default function EquationPlotter({ matrixA, vectorB, solution }) {
  const plotRef = useRef(null);

  useEffect(() => {
    if (!plotRef.current || !matrixA || !vectorB || matrixA.length !== 2) return;

    // A is 2x2: [[a11, a12], [a21, a22]]
    // B is 2: [b1, b2]
    // Solution is 2: [x1, x2] (which correspond to x, y axes)
    const [[a11, a12], [a21, a22]] = matrixA;
    const [b1, b2] = vectorB;
    const [solX, solY] = solution || [0, 0];

    // Determine x domain for plotting
    // Center it on the solution if available
    const minX = solution ? solX - 5 : -10;
    const maxX = solution ? solX + 5 : 10;
    const step = (maxX - minX) / 100;
    
    const xValues = [];
    for (let x = minX; x <= maxX; x += step) {
      xValues.push(x);
    }

    // Y values calculations
    // Eq 1: a11*x + a12*y = b1 => y = (b1 - a11*x)/a12
    // If a12 is 0, then Eq 1 is vertical line: x = b1/a11
    const yValues1 = [];
    const eq1Vertical = Math.abs(a12) < 1e-12;
    if (!eq1Vertical) {
      xValues.forEach(x => {
        yValues1.push((b1 - a11 * x) / a12);
      });
    }

    // Eq 2: a21*x + a22*y = b2 => y = (b2 - a21*x)/a22
    // If a22 is 0, then Eq 2 is vertical line: x = b2/a21
    const yValues2 = [];
    const eq2Vertical = Math.abs(a22) < 1e-12;
    if (!eq2Vertical) {
      xValues.forEach(x => {
        yValues2.push((b2 - a21 * x) / a22);
      });
    }

    const data = [];

    // Equation 1 trace
    if (eq1Vertical) {
      const vertX = b1 / a11;
      const vertY = [solY - 5, solY + 5];
      data.push({
        x: [vertX, vertX],
        y: vertY,
        type: 'scatter',
        mode: 'lines',
        name: `Eq 1: ${a11}x = ${b1}`,
        line: { color: '#2563EB', width: 3 }
      });
    } else {
      data.push({
        x: xValues,
        y: yValues1,
        type: 'scatter',
        mode: 'lines',
        name: `Eq 1: ${a11}x + ${a12}y = ${b1}`,
        line: { color: '#2563EB', width: 3 }
      });
    }

    // Equation 2 trace
    if (eq2Vertical) {
      const vertX = b2 / a21;
      const vertY = [solY - 5, solY + 5];
      data.push({
        x: [vertX, vertX],
        y: vertY,
        type: 'scatter',
        mode: 'lines',
        name: `Eq 2: ${a21}x = ${b2}`,
        line: { color: '#EC4899', width: 3 } // Pink for contrast
      });
    } else {
      data.push({
        x: xValues,
        y: yValues2,
        type: 'scatter',
        mode: 'lines',
        name: `Eq 2: ${a21}x + ${a22}y = ${b2}`,
        line: { color: '#EC4899', width: 3 }
      });
    }

    // Solution Point trace
    if (solution) {
      data.push({
        x: [solX],
        y: [solY],
        type: 'scatter',
        mode: 'markers+text',
        name: 'Intersection (Solution)',
        marker: { color: '#10B981', size: 12, line: { color: 'white', width: 2 } },
        text: [`(${solX.toFixed(3)}, ${solY.toFixed(3)})`],
        textposition: 'top center',
        font: { family: 'ui-monospace, monospace', size: 12, color: '#0F172A' }
      });
    }

    const layout = {
      title: {
        text: '2D Geometric Interpretation (AX = B)',
        font: { family: 'system-ui, sans-serif', size: 16, weight: 'bold', color: '#1E293B' }
      },
      xaxis: {
        title: 'Variable x₁ (x-axis)',
        gridcolor: '#F1F5F9',
        zerolinecolor: '#CBD5E1',
        zerolinewidth: 1.5,
        font: { family: 'system-ui' }
      },
      yaxis: {
        title: 'Variable x₂ (y-axis)',
        gridcolor: '#F1F5F9',
        zerolinecolor: '#CBD5E1',
        zerolinewidth: 1.5,
        font: { family: 'system-ui' }
      },
      legend: {
        orientation: 'h',
        y: -0.2,
        x: 0.5,
        xanchor: 'center'
      },
      margin: { l: 50, r: 20, t: 50, b: 60 },
      plot_bgcolor: 'white',
      paper_bgcolor: 'white',
      hovermode: 'closest'
    };

    const config = {
      responsive: true,
      displayModeBar: true,
      displaylogo: false,
      modeBarButtonsToRemove: ['select2d', 'lasso2d', 'toggleSpikelines']
    };

    Plotly.newPlot(plotRef.current, data, layout, config);

    return () => {
      if (plotRef.current) {
        Plotly.purge(plotRef.current);
      }
    };
  }, [matrixA, vectorB, solution]);

  return (
    <div className="bg-white rounded-2xl border border-slate-200 shadow-sm p-6 flex flex-col h-full">
      <div className="flex items-center gap-2 mb-4">
        <LineChart className="w-5 h-5 text-blue-600" />
        <h3 className="font-semibold text-slate-800 text-base">Geometric Visualization</h3>
      </div>
      
      {/* Plot container */}
      <div className="flex-1 w-full min-h-[360px]" ref={plotRef}></div>
      
      <div className="mt-3 text-xs text-slate-400 leading-relaxed text-center">
        Each linear equation is represented as a line. The unique solution vector represents the intersection point of the equations in R².
      </div>
    </div>
  );
}
