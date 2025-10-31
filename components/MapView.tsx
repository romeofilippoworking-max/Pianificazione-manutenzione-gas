
import React from 'react';
import { Job } from '../types';

interface MapViewProps {
  jobs: Job[];
}

const MapView: React.FC<MapViewProps> = ({ jobs }) => {
  const generateMapsUrl = (jobs: Job[]): string | null => {
    if (jobs.length < 2) {
      return null;
    }
    const baseUrl = 'https://www.google.com/maps/dir/';
    const waypoints = jobs
      .map(job => `${job.indirizzo}, ${job.numeroCivico}, ${job.comune}`)
      .map(address => encodeURIComponent(address))
      .join('/');
    return `${baseUrl}${waypoints}`;
  };

  const mapsUrl = generateMapsUrl(jobs);

  const renderContent = () => {
    if (jobs.length === 0) {
      return (
        <div className="text-center text-gray-500">
            <svg xmlns="http://www.w3.org/2000/svg" className="h-16 w-16 mx-auto" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1} d="M17.657 16.657L13.414 20.9a1.998 1.998 0 01-2.827 0l-4.244-4.243a8 8 0 1111.314 0z" />
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1} d="M15 11a3 3 0 11-6 0 3 3 0 016 0z" />
            </svg>
            <p className="mt-2 font-semibold">Visualizzazione Mappa</p>
            <p className="text-sm">Il percorso per il tecnico selezionato apparirà qui.</p>
        </div>
      );
    }

    if (!mapsUrl) {
      return (
        <div className="text-center text-gray-400">
           <svg xmlns="http://www.w3.org/2000/svg" className="h-16 w-16 mx-auto text-yellow-500" viewBox="0 0 20 20" fill="currentColor">
            <path fillRule="evenodd" d="M8.257 3.099c.765-1.36 2.722-1.36 3.486 0l5.58 9.92c.75 1.334-.21 3.03-1.742 3.03H4.42c-1.532 0-2.492-1.696-1.742-3.03l5.58-9.92zM10 13a1 1 0 110-2 1 1 0 010 2zm-1-8a1 1 0 00-1 1v3a1 1 0 002 0V6a1 1 0 00-1-1z" clipRule="evenodd" />
          </svg>
          <p className="mt-2 font-semibold">Percorso non disponibile</p>
          <p className="text-sm">Sono necessari almeno due interventi per generare un percorso sulla mappa.</p>
        </div>
      );
    }

    return (
       <div className="text-center">
            <svg xmlns="http://www.w3.org/2000/svg" className="h-16 w-16 mx-auto text-green-400" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                 <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="1.5" d="M9 20l-5.447-2.724A1 1 0 013 16.382V5.618a1 1 0 011.447-.894L9 7m0 13l6-3m-6 3V7m6 10l4.553 2.276A1 1 0 0021 18.382V7.618a1 1 0 00-.553-.894L15 4m0 13V4m0 0L9 7" />
            </svg>
            <p className="mt-4 font-semibold text-gray-200">Il percorso è pronto!</p>
            <a
              href={mapsUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="mt-4 inline-flex items-center gap-2 bg-blue-600 hover:bg-blue-700 text-white font-semibold px-4 py-2 rounded-lg transition-colors shadow-md"
            >
                <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" viewBox="0 0 20 20" fill="currentColor">
                    <path fillRule="evenodd" d="M12.586 4.586a2 2 0 112.828 2.828l-3 3a2 2 0 01-2.828 0l-1.5-1.5a2 2 0 112.828-2.828l1.5 1.5l3-3a2 2 0 010 2.828l-3 3a2 2 0 11-2.828-2.828l1.5-1.5-1.5-1.5a2 2 0 112.828 2.828l3-3a2 2 0 01-2.828-2.828z" clipRule="evenodd" />
                </svg>
                <span>Visualizza su Google Maps</span>
            </a>
       </div>
    );
  };
  
  return (
    <div className="bg-gray-800 rounded-lg shadow-lg flex-grow flex flex-col border border-gray-700">
      <div className="p-4 border-b border-gray-700">
        <h3 className="font-bold text-lg text-white">Mappa Percorso</h3>
        <p className="text-sm text-gray-400">
          {jobs.length > 0 ? `${jobs.length} fermate su questo percorso` : 'Seleziona una pianificazione per vedere il percorso'}
        </p>
      </div>
      <div className="flex-grow bg-gray-700/30 rounded-b-lg flex items-center justify-center p-4">
        {renderContent()}
      </div>
    </div>
  );
};

export default MapView;
