import React from 'react';

interface ControlsProps {
  jobsPerTech: number;
  setJobsPerTech: (value: number) => void;
  onGenerate: () => void;
  isLoading: boolean;
  onExport: () => void;
  hasSchedules: boolean;
  onFileUpload: (file: File) => void;
  hasJobs: boolean;
  loadingMessage: string;
}

const Controls: React.FC<ControlsProps> = ({ jobsPerTech, setJobsPerTech, onGenerate, isLoading, onExport, hasSchedules, onFileUpload, hasJobs, loadingMessage }) => {
  const fileInputRef = React.useRef<HTMLInputElement>(null);

  const handleFileChange = (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (file) {
      onFileUpload(file);
    }
     // Reset file input to allow re-uploading the same file
    if(event.target){
        event.target.value = '';
    }
  };

  const handleUploadClick = () => {
    fileInputRef.current?.click();
  };
  
  return (
    <div className="bg-gray-800/60 p-4 rounded-xl shadow-lg border border-gray-700 flex flex-col sm:flex-row items-center justify-between gap-4">
      <div className="flex items-center gap-3 w-full sm:w-auto">
        <label htmlFor="jobsPerTech" className="font-medium text-gray-300 whitespace-nowrap">
          Lavori per Tecnico:
        </label>
        <input
          type="number"
          id="jobsPerTech"
          value={jobsPerTech}
          onChange={(e) => setJobsPerTech(Number(e.target.value))}
          className="bg-gray-700 border border-gray-600 text-white rounded-md px-3 py-2 w-20 focus:ring-2 focus:ring-blue-500 focus:outline-none transition"
          min="1"
          disabled={isLoading}
        />
      </div>
      <div className="flex items-center gap-4 w-full sm:w-auto">
        <input
          type="file"
          ref={fileInputRef}
          onChange={handleFileChange}
          className="hidden"
          accept=".csv"
        />
        <button
          onClick={handleUploadClick}
          disabled={isLoading}
          className="w-full sm:w-auto flex items-center justify-center gap-2 bg-purple-600 hover:bg-purple-700 disabled:bg-purple-800 disabled:cursor-not-allowed text-white font-semibold px-4 py-2 rounded-lg transition-colors shadow-md"
        >
          <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" viewBox="0 0 20 20" fill="currentColor">
            <path fillRule="evenodd" d="M3 17a1 1 0 011-1h12a1 1 0 110 2H4a1 1 0 01-1-1zM6.293 6.707a1 1 0 010-1.414l3-3a1 1 0 011.414 0l3 3a1 1 0 01-1.414 1.414L11 5.414V13a1 1 0 11-2 0V5.414L7.707 6.707a1 1 0 01-1.414 0z" clipRule="evenodd" />
          </svg>
          <span>Carica File</span>
        </button>
        <button
          onClick={onGenerate}
          disabled={isLoading || !hasJobs}
          className="w-full sm:w-auto flex items-center justify-center gap-2 bg-blue-600 hover:bg-blue-700 disabled:bg-blue-800 disabled:cursor-not-allowed text-white font-semibold px-4 py-2 rounded-lg transition-colors shadow-md disabled:shadow-none"
        >
          {isLoading ? (
            <svg className="animate-spin h-5 w-5 text-white" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
              <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
              <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
            </svg>
          ) : (
            <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" viewBox="0 0 20 20" fill="currentColor">
              <path d="M5 4a1 1 0 00-2 0v7.268a2 2 0 000 3.464V16a1 1 0 102 0v-1.268a2 2 0 000-3.464V4zM11 4a1 1 0 10-2 0v1.268a2 2 0 000 3.464V16a1 1 0 102 0V8.732a2 2 0 000-3.464V4zM16 3a1 1 0 011 1v7.268a2 2 0 010 3.464V16a1 1 0 11-2 0v-1.268a2 2 0 010-3.464V4a1 1 0 011-1z" />
            </svg>
          )}
          <span>{isLoading ? loadingMessage : 'Genera Pianificazioni'}</span>
        </button>
        {hasSchedules && (
          <button
            onClick={onExport}
            disabled={isLoading}
            className="w-full sm:w-auto flex items-center justify-center gap-2 bg-green-600 hover:bg-green-700 disabled:bg-green-800 disabled:cursor-not-allowed text-white font-semibold px-4 py-2 rounded-lg transition-colors shadow-md"
          >
             <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" viewBox="0 0 20 20" fill="currentColor">
                <path fillRule="evenodd" d="M3 17a1 1 0 011-1h12a1 1 0 110 2H4a1 1 0 01-1-1zM6.293 6.707a1 1 0 010-1.414l3-3a1 1 0 011.414 0l3 3a1 1 0 01-1.414 1.414L11 5.414V13a1 1 0 11-2 0V5.414L7.707 6.707a1 1 0 01-1.414 0z" clipRule="evenodd" />
            </svg>
            <span>Esporta</span>
          </button>
        )}
      </div>
    </div>
  );
};

export default Controls;
