// Helper to trigger JSON downloads of matrix and step-by-step solutions
export function downloadJSON(data, filename = 'linear-solver-results.json') {
  const jsonString = `data:text/json;charset=utf-8,${encodeURIComponent(
    JSON.stringify(data, null, 2)
  )}`;
  const downloadAnchor = document.createElement('a');
  downloadAnchor.setAttribute('href', jsonString);
  downloadAnchor.setAttribute('download', filename);
  document.body.appendChild(downloadAnchor);
  downloadAnchor.click();
  downloadAnchor.remove();
}

// Helper to download augmented matrix coefficients as a CSV file
export function downloadCSV(matrixA, vectorB, solution = null, filename = 'matrix-system.csv') {
  let csvContent = '';
  const n = matrixA.length;

  // Header
  const headers = [];
  for (let i = 1; i <= n; i++) headers.push(`A_row_col${i}`);
  headers.push('B_vector');
  if (solution) headers.push('Solution_X');
  csvContent += headers.join(',') + '\n';

  // Rows
  for (let i = 0; i < n; i++) {
    const row = [...matrixA[i], vectorB[i]];
    if (solution) {
      row.push(solution[i]);
    }
    csvContent += row.join(',') + '\n';
  }

  const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.setAttribute('href', url);
  link.setAttribute('download', filename);
  link.style.visibility = 'hidden';
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
}

// Trigger browser printing window for professional PDF export
export function triggerPrint() {
  window.print();
}
