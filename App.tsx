import React, { useState, useCallback } from 'react';
import { Job, Schedule } from './types';
import { ALL_COLUMNS } from './constants';
import { streamedScheduleGenerator, modifyScheduleWithChat } from './services/geminiService';
import { exportToCsv } from './utils/export';
import { parseCsv } from './utils/csvParser';

import Header from './components/Header';
import Controls from './components/Controls';
import ScheduleView from './components/ScheduleView';
import MapView from './components/MapView';
import ChatBot from './components/ChatBot';
import ExportModal from './components/ExportModal';

export default function App() {
  const [jobs, setJobs] = useState<Job[]>([]);
  const [schedules, setSchedules] = useState<Schedule[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const [loadingMessage, setLoadingMessage] = useState('Generazione...');
  const [error, setError] = useState<string | null>(null);
  const [jobsPerTech, setJobsPerTech] = useState<number>(8);
  const [activeScheduleId, setActiveScheduleId] = useState<string | null>(null);

  const [isModalOpen, setIsModalOpen] = useState(false);
  const [columnsToExport, setColumnsToExport] = useState<string[]>(ALL_COLUMNS);

  const handleFileUpload = async (file: File) => {
    if (!file) return;
    setIsLoading(true);
    setLoadingMessage('Caricamento file...');
    setError(null);

    if (!file.name.toLowerCase().endsWith('.csv')) {
      setError("Formato file non supportato. Si prega di caricare un file .csv");
      setIsLoading(false);
      return;
    }

    try {
      const fileContent = await file.text();
      const parsedJobs = parseCsv(fileContent);
      setJobs(parsedJobs);
      setSchedules([]); // Clear old schedules when new data is loaded
      setActiveScheduleId(null);
    } catch (e: any) {
      console.error(e);
      setError(`Errore nel leggere il file: ${e.message}`);
    } finally {
      setIsLoading(false);
    }
  };

  const handleGenerateSchedules = useCallback(async () => {
    setIsLoading(true);
    setError(null);
    try {
      const generator = streamedScheduleGenerator(jobs, jobsPerTech);
      for await (const update of generator) {
        setLoadingMessage(update.message);
        setSchedules(update.schedules);
        
        // Keep the active schedule selected if it still exists
        if (activeScheduleId && !update.schedules.find(s => s.id === activeScheduleId)) {
           setActiveScheduleId(update.schedules.length > 0 ? update.schedules[0].id : null);
        } else if (!activeScheduleId && update.schedules.length > 0) {
            setActiveScheduleId(update.schedules[0].id);
        }
      }

    } catch (e) {
      console.error(e);
      setError('Impossibile generare le pianificazioni. Riprova.');
      setSchedules([]); // Clear potentially partial schedules
    } finally {
      setIsLoading(false);
      setLoadingMessage('Generazione...');
    }
  }, [jobs, jobsPerTech, activeScheduleId]);

  const handleChatSubmit = async (message: string): Promise<string> => {
    setIsLoading(true);
    setLoadingMessage('Modifica in corso...');
    setError(null);
    try {
      const { updatedSchedules, explanation } = await modifyScheduleWithChat(schedules, message);
      
      if (Array.isArray(updatedSchedules) && updatedSchedules.length > 0) {
        setSchedules(updatedSchedules);
        return explanation || "Pianificazione aggiornata.";
      } else {
        const errorMessage = explanation || 'L\'IA non ha restituito una pianificazione aggiornata valida.';
        setError(errorMessage);
        return errorMessage;
      }
    } catch (e) {
      console.error(e);
      const errorMessage = 'Scusa, non ho potuto modificare la pianificazione. Prova con una richiesta diversa.';
      setError(errorMessage);
      return errorMessage;
    } finally {
      setIsLoading(false);
    }
  };

  const handleExport = () => {
    const flatData = schedules.flatMap((schedule) => 
      schedule.jobs.map(job => ({
        ...job,
        'Tecnico': schedule.technicianName
      }))
    );
    exportToCsv(flatData, ['Tecnico', ...columnsToExport], 'pianificazioni.csv');
    setIsModalOpen(false);
  };
  
  const activeJobs = schedules.find(s => s.id === activeScheduleId)?.jobs || [];

  return (
    <div className="min-h-screen bg-gray-900 text-gray-100 font-sans">
      <Header />
      <main className="p-4 sm:p-6 lg:p-8">
        <Controls
          jobsPerTech={jobsPerTech}
          setJobsPerTech={setJobsPerTech}
          onGenerate={handleGenerateSchedules}
          isLoading={isLoading}
          onExport={() => setIsModalOpen(true)}
          hasSchedules={schedules.length > 0}
          onFileUpload={handleFileUpload}
          hasJobs={jobs.length > 0}
          loadingMessage={loadingMessage}
        />
        {error && <div className="mt-4 p-3 bg-red-800 border border-red-600 text-white rounded-lg text-center">{error}</div>}
        
        <div className="mt-6 grid grid-cols-1 lg:grid-cols-3 gap-6">
          <div className="lg:col-span-2">
            <ScheduleView 
              schedules={schedules} 
              setSchedules={setSchedules} 
              isLoading={isLoading}
              setActiveScheduleId={setActiveScheduleId}
              activeScheduleId={activeScheduleId}
              hasJobs={jobs.length > 0}
              loadingMessage={loadingMessage}
            />
          </div>
          <div className="flex flex-col gap-6 h-[80vh]">
             <MapView jobs={activeJobs} />
             <ChatBot onSendMessage={handleChatSubmit} isLoading={isLoading} />
          </div>
        </div>
      </main>
      <ExportModal
        isOpen={isModalOpen}
        onClose={() => setIsModalOpen(false)}
        allColumns={ALL_COLUMNS}
        selectedColumns={columnsToExport}
        setSelectedColumns={setColumnsToExport}
        onExport={handleExport}
      />
    </div>
  );
}
