import React from 'react';
import { Job } from '../types';

interface JobCardProps {
  job: Job;
  onDragStart: (e: React.DragEvent<HTMLDivElement>) => void;
}

const JobCard: React.FC<JobCardProps> = ({ job, onDragStart }) => {
  return (
    <div
      draggable
      onDragStart={onDragStart}
      className="bg-gray-700/50 p-3 rounded-lg border border-gray-600 cursor-grab hover:bg-gray-700 transition-colors shadow-md"
    >
      <div className="flex justify-between items-start">
        <p className="font-semibold text-white break-words">{job.indirizzo}, {job.numeroCivico}</p>
        <span className="text-xs bg-blue-900/50 text-blue-300 px-2 py-1 rounded-full whitespace-nowrap">{job.fascia}</span>
      </div>
      <p className="text-sm text-gray-300">{job.comune}</p>
      <div className="mt-2 pt-2 border-t border-gray-600/50 flex justify-between text-xs text-gray-400">
        <span>POD: {job.pod}</span>
        <span>Ordine: {job.ordine}</span>
      </div>
    </div>
  );
};

export default JobCard;