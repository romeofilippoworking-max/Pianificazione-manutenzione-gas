
export function exportToCsv<T extends object>(data: T[], columns: (keyof T | string)[], filename: string): void {
  const header = columns.join(',');
  const rows = data.map(row => {
    return columns.map(col => {
      const value = row[col as keyof T];
      let formattedValue = '';
      if (value !== null && value !== undefined) {
        formattedValue = String(value);
      }
      // Escape commas and quotes
      if (formattedValue.includes(',') || formattedValue.includes('"')) {
        return `"${formattedValue.replace(/"/g, '""')}"`;
      }
      return formattedValue;
    }).join(',');
  });

  const csvContent = [header, ...rows].join('\n');
  const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
  const link = document.createElement('a');
  if (link.href) {
    URL.revokeObjectURL(link.href);
  }
  const url = URL.createObjectURL(blob);
  link.setAttribute('href', url);
  link.setAttribute('download', filename);
  link.style.visibility = 'hidden';
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
}
