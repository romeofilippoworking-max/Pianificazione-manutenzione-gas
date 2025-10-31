import React from 'react';

interface ExportModalProps {
  isOpen: boolean;
  onClose: () => void;
  allColumns: string[];
  selectedColumns: string[];
  setSelectedColumns: (columns: string[]) => void;
  onExport: () => void;
}

const ExportModal: React.FC<ExportModalProps> = ({ isOpen, onClose, allColumns, selectedColumns, setSelectedColumns, onExport }) => {
  if (!isOpen) return null;

  const handleCheckboxChange = (column: string) => {
    if (selectedColumns.includes(column)) {
      setSelectedColumns(selectedColumns.filter(c => c !== column));
    } else {
      setSelectedColumns([...selectedColumns, column]);
    }
  };

  const getColumnDisplayName = (column: string) => {
     // Simple camelCase to Title Case, can be expanded if needed
    const result = column.replace(/([A-Z])/g, ' $1');
    return result.charAt(0).toUpperCase() + result.slice(1);
  }

  return (
    <div className="fixed inset-0 bg-black bg-opacity-70 flex justify-center items-center z-50 transition-opacity">
      <div className="bg-gray-800 rounded-lg shadow-2xl p-6 w-full max-w-md border border-gray-700">
        <div className="flex justify-between items-center mb-4">
          <h2 className="text-xl font-bold text-white">Opzioni di Esportazione</h2>
          <button onClick={onClose} className="text-gray-400 hover:text-white">&times;</button>
        </div>
        <p className="text-gray-300 mb-4">Seleziona le colonne da includere nell'esportazione CSV.</p>
        
        <div className="grid grid-cols-2 gap-3 max-h-60 overflow-y-auto p-2 bg-gray-900/50 rounded-md">
          {allColumns.map(column => (
            <label key={column} className="flex items-center space-x-2 text-gray-200 cursor-pointer">
              <input
                type="checkbox"
                checked={selectedColumns.includes(column)}
                onChange={() => handleCheckboxChange(column)}
                className="form-checkbox h-4 w-4 bg-gray-700 border-gray-600 rounded text-blue-500 focus:ring-blue-500"
              />
              <span className="capitalize">{getColumnDisplayName(column)}</span>
            </label>
          ))}
        </div>

        <div className="mt-6 flex justify-end gap-4">
          <button
            onClick={onClose}
            className="px-4 py-2 bg-gray-600 hover:bg-gray-700 text-white font-semibold rounded-lg transition-colors"
          >
            Annulla
          </button>
          <button
            onClick={onExport}
            className="px-4 py-2 bg-green-600 hover:bg-green-700 text-white font-semibold rounded-lg transition-colors"
          >
            Esporta CSV
          </button>
        </div>
      </div>
    </div>
  );
};

export default ExportModal;