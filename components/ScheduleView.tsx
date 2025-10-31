import React from 'react';
import { Schedule, Job } from '../types';
import JobCard from './JobCard';

interface ScheduleViewProps {
  schedules: Schedule[];
  setSchedules: React.Dispatch<React.SetStateAction<Schedule[]>>;
  isLoading: boolean;
  setActiveScheduleId: (id: string | null) => void;
  activeScheduleId: string | null;
  hasJobs: boolean;
  loadingMessage: string;
}

const ScheduleView: React.FC<ScheduleViewProps> = ({ schedules, setSchedules, isLoading, setActiveScheduleId, activeScheduleId, hasJobs, loadingMessage }) => {

  const onDragStart = (e: React.DragEvent<HTMLDivElement>, jobId: string, sourceScheduleId: string) => {
    e.dataTransfer.setData('jobId', jobId);
    e.dataTransfer.setData('sourceScheduleId', sourceScheduleId);
  };

  const onDragOver = (e: React.DragEvent<HTMLDivElement>) => {
    e.preventDefault();
  };

  const onDrop = (e: React.DragEvent<HTMLDivElement>, targetScheduleId: string) => {
    e.preventDefault();
    const jobId = e.dataTransfer.getData('jobId');
    const sourceScheduleId = e.dataTransfer.getData('sourceScheduleId');

    if (isLoading || !jobId || !sourceScheduleId || sourceScheduleId === targetScheduleId) {
        return;
    }

    let jobToMove: Job | undefined;
    const newSchedules = schedules.map(schedule => {
      if (schedule.id === sourceScheduleId) {
        jobToMove = schedule.jobs.find(job => job.id === jobId);
        return { ...schedule, jobs: schedule.jobs.filter(job => job.id !== jobId) };
      }
      return schedule;
    });

    if (jobToMove) {
      const finalSchedules = newSchedules.map(schedule => {
        if (schedule.id === targetScheduleId) {
          return { ...schedule, jobs: [...schedule.jobs, jobToMove!] };
        }
        return schedule;
      });
      setSchedules(finalSchedules);
    }
  };


  if (isLoading && schedules.length === 0) {
    return (
        <div className="flex justify-center items-center h-96 bg-gray-800/50 rounded-lg">
            <div className="text-center">
                <svg className="animate-spin mx-auto h-12 w-12 text-blue-400" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                    <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                    <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                </svg>
                <p className="mt-4 text-lg font-semibold text-gray-300">{loadingMessage}</p>
                <p className="text-gray-400">Attendere prego, l'intelligenza artificiale sta lavorando.</p>
            </div>
        </div>
    );
  }
  
  if (!hasJobs) {
      return (
          <div className="flex justify-center items-center h-96 bg-gray-800/50 rounded-lg border-2 border-dashed border-gray-700">
              <div className="text-center">
                  <svg xmlns="http://www.w.org/2000/svg" className="mx-auto h-12 w-12 text-gray-500" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                     <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M9 13h6m-3-3v6m5 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
                  </svg>
                  <p className="mt-4 text-lg font-semibold text-gray-300">Nessun dato caricato.</p>
                  <p className="text-gray-400">Per iniziare, clicca su "Carica File" per importare i tuoi interventi.</p>
              </div>
          </div>
      );
  }

   if (schedules.length === 0 && !isLoading) {
      return (
          <div className="flex justify-center items-center h-96 bg-gray-800/50 rounded-lg border-2 border-dashed border-gray-700">
              <div className="text-center">
                  <svg xmlns="http://www.w3.org/2000/svg" className="mx-auto h-12 w-12 text-gray-500" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
                  </svg>
                  <p className="mt-4 text-lg font-semibold text-gray-300">Nessuna pianificazione generata.</p>
                  <p className="text-gray-400">Imposta i parametri e clicca su "Genera Pianificazioni".</p>
              </div>
          </div>
      );
  }

  return (
    <div className={`grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-6 ${isLoading ? 'opacity-70 pointer-events-none' : ''}`}>
      {schedules.map((schedule) => (
        <div
          key={schedule.id}
          onDragOver={onDragOver}
          onDrop={(e) => onDrop(e, schedule.id)}
          onClick={() => setActiveScheduleId(schedule.id)}
          className={`bg-gray-800 rounded-lg shadow-lg transition-all duration-300 ${activeScheduleId === schedule.id ? 'ring-2 ring-blue-500' : 'ring-1 ring-gray-700'} `}
        >
          <div className="p-4 border-b border-gray-700">
            <h3 className="font-bold text-lg text-white">{schedule.technicianName}</h3>
            <p className="text-sm text-gray-400">{schedule.jobs.length} lavori assegnati</p>
          </div>
          <div className="p-4 space-y-3 h-[60vh] overflow-y-auto">
            {schedule.jobs.length > 0 ? (
                schedule.jobs
                .slice() // Create a shallow copy to avoid mutating the original array
                .sort((a, b) => a.fascia.localeCompare(b.fascia)) // Sort jobs by time slot
                .map((job) => (
                    <JobCard
                        key={job.id + job.ordine} // More unique key in case of duplicate PODs in a list
                        job={job}
                        onDragStart={(e) => onDragStart(e, job.id, schedule.id)}
                    />
                ))
            ) : (
                <div className="text-center text-gray-500 pt-10">
                    <p>Nessun lavoro assegnato.</p>
                </div>
            )}
          </div>
        </div>
      ))}
    </div>
  );
};

export default ScheduleView;
