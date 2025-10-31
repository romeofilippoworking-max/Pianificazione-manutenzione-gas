export interface Job {
  id: string; // Using POD as a unique ID
  pod: string;
  ordine: string;
  giornoAgenda: string;
  fascia: string;
  tecnologia: string;
  indirizzo: string;
  numeroCivico: string;
  comune: string;
}

export interface Schedule {
  id: string; // Unique ID for the schedule (e.g., technician's ID)
  technicianName: string;
  jobs: Job[];
}

export interface ScheduleUpdate {
  schedules: Schedule[];
  message: string;
}
