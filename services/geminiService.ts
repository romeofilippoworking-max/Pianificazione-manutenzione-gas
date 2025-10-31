import { GoogleGenAI, Type } from "@google/genai";
import { Job, Schedule, ScheduleUpdate } from '../types';

// Fix: Initialize the GoogleGenAI client according to the guidelines.
// The API key must be provided via an environment variable.
const ai = new GoogleGenAI({ apiKey: process.env.API_KEY! });

const findJobById = (jobs: Job[], id: string): Job | undefined => jobs.find(job => job.id === id);

export async function* streamedScheduleGenerator(
  jobs: Job[],
  jobsPerTech: number
): AsyncGenerator<ScheduleUpdate> {
  if (jobs.length === 0) {
    yield { schedules: [], message: 'Nessun lavoro da pianificare.' };
    return;
  }

  const numTechnicians = Math.ceil(jobs.length / jobsPerTech);
  yield { schedules: [], message: `Calcolo per ${numTechnicians} tecnici...` };

  const prompt = `Sei un esperto pianificatore logistico per un'azienda di manutenzione gas. Il tuo compito è creare pianificazioni giornaliere ottimizzate per i tecnici.

**Dati di Input:**
Una lista di interventi da pianificare, in formato JSON. Ogni intervento ha un 'id' univoco (il 'pod'), un indirizzo ('indirizzo', 'numeroCivico', 'comune'), e una fascia oraria richiesta ('fascia').

**Compito:**
1. Raggruppa gli interventi in pianificazioni per ${numTechnicians} tecnici.
2. Ogni tecnico deve avere al massimo ${jobsPerTech} interventi.
3. Ottimizza i percorsi per ogni tecnico per minimizzare i tempi di viaggio. Raggruppa interventi geograficamente vicini.
4. Rispetta la fascia oraria ('fascia') per ogni intervento.
5. Assegna un nome a ogni tecnico (es. "Tecnico 1", "Tecnico 2", ...).
6. Ordina gli interventi per ogni tecnico in un ordine logico di esecuzione, considerando sia la posizione geografica sia la fascia oraria.

**Formato di Output:**
Rispondi con un array JSON di oggetti. Ogni oggetto deve avere:
- "technicianName": una stringa per il nome del tecnico.
- "job_ids": un array di stringhe, dove ogni stringa è l' 'id' di un intervento assegnato a quel tecnico, nell'ordine in cui dovrebbe eseguirlo.

Ecco gli interventi da pianificare oggi:
${JSON.stringify(jobs.map(({ id, indirizzo, numeroCivico, comune, fascia }) => ({ id, indirizzo, numeroCivico, comune, fascia })))}
`;

  try {
    yield { schedules: [], message: 'Invio richiesta all\'IA...' };

    // Fix: Use a recommended model for complex tasks like route optimization.
    const responseStream = await ai.models.generateContentStream({
        model: 'gemini-2.5-pro',
        contents: [{ parts: [{ text: prompt }] }],
        config: {
          responseMimeType: "application/json",
          responseSchema: {
            type: Type.ARRAY,
            items: {
              type: Type.OBJECT,
              properties: {
                technicianName: { type: Type.STRING },
                job_ids: {
                  type: Type.ARRAY,
                  items: { type: Type.STRING }
                }
              },
              required: ['technicianName', 'job_ids']
            }
          }
        }
    });

    yield { schedules: [], message: 'L\'IA sta elaborando la pianificazione...' };
    
    let fullResponseText = '';
    for await (const chunk of responseStream) {
        fullResponseText += chunk.text;
    }

    yield { schedules: [], message: 'Analisi della risposta...' };

    const parsedResponse = JSON.parse(fullResponseText);
    
    if (!Array.isArray(parsedResponse)) {
      throw new Error('La risposta dell\'IA non è nel formato atteso (array).');
    }

    const finalSchedules: Schedule[] = parsedResponse.map((s: any, index: number) => {
      if (!s.job_ids || !Array.isArray(s.job_ids)) return null;

      const assignedJobs = s.job_ids
        .map((jobId: string) => findJobById(jobs, jobId))
        .filter((j): j is Job => j !== undefined);
      
      return {
        id: s.technicianName || `tech-${index + 1}`,
        technicianName: s.technicianName || `Tecnico ${index + 1}`,
        jobs: assignedJobs
      };
    }).filter((s): s is Schedule => s !== null);
    
    yield { schedules: finalSchedules, message: 'Pianificazione completata!' };

  } catch (error) {
    console.error("Error generating schedules:", error);
    throw new Error("Impossibile comunicare con il servizio di pianificazione AI.");
  }
}

export async function modifyScheduleWithChat(
  schedules: Schedule[],
  message: string
): Promise<{ updatedSchedules: Schedule[], explanation: string }> {
  if (schedules.length === 0) {
    return { updatedSchedules: [], explanation: "Non ci sono pianificazioni da modificare. Generane una prima." };
  }

  const allJobsMap = new Map<string, Job>();
  schedules.forEach(s => s.jobs.forEach(j => allJobsMap.set(j.id, j)));

  const simplifiedSchedules = schedules.map(s => ({
      technicianName: s.technicianName,
      jobs: s.jobs.map(j => ({ id: j.id, indirizzo: j.indirizzo, numeroCivico: j.numeroCivico, comune: j.comune, fascia: j.fascia }))
  }));

  const prompt = `Sei un assistente AI che aiuta a modificare le pianificazioni dei tecnici.

**Pianificazioni Attuali:**
Ecco le pianificazioni attuali in formato JSON. Ogni pianificazione ha un nome di tecnico e una lista di interventi.
${JSON.stringify(simplifiedSchedules)}

**Richiesta Utente:**
"${message}"

**Compito:**
1. Analizza la richiesta dell'utente e modifica le pianificazioni di conseguenza. Puoi spostare interventi tra tecnici o riordinare gli interventi per un tecnico.
2. Fornisci una breve spiegazione testuale delle modifiche che hai apportato.
3. Se la richiesta non è chiara o non può essere soddisfatta, spiegane il motivo e restituisci le pianificazioni originali non modificate.

**Formato di Output:**
Rispondi con un singolo oggetto JSON con le seguenti chiavi:
- "updatedSchedules": L'array JSON COMPLETO delle pianificazioni aggiornate. La struttura deve contenere un array di oggetti, ognuno con "technicianName" e un array "job_ids" contenente gli ID degli interventi.
- "explanation": Una stringa di testo che spiega la modifica.

IMPORTANTE: Restituisci SEMPRE la struttura completa di "updatedSchedules" per TUTTI i tecnici, anche per quelli la cui pianificazione non è cambiata.
`;
  
  try {
    const response = await ai.models.generateContent({
        model: 'gemini-2.5-pro',
        contents: [{ parts: [{ text: prompt }] }],
        config: {
          responseMimeType: "application/json",
          responseSchema: {
            type: Type.OBJECT,
            properties: {
              updatedSchedules: {
                type: Type.ARRAY,
                items: {
                  type: Type.OBJECT,
                  properties: {
                    technicianName: { type: Type.STRING },
                    job_ids: {
                      type: Type.ARRAY,
                      items: { type: Type.STRING }
                    }
                  },
                  required: ['technicianName', 'job_ids']
                }
              },
              explanation: { type: Type.STRING }
            },
            required: ['updatedSchedules', 'explanation']
          }
        }
    });

    const responseText = response.text;
    const result = JSON.parse(responseText);

    if (!result.updatedSchedules || !Array.isArray(result.updatedSchedules)) {
        throw new Error("La risposta dell'IA non contiene 'updatedSchedules' validi.");
    }
    
    const reconstructedSchedules: Schedule[] = result.updatedSchedules.map((s: any, index: number) => {
        const jobsForTechnician = s.job_ids
            .map((jobId: string) => allJobsMap.get(jobId))
            .filter((j): j is Job => j !== undefined);
        
        return {
            id: s.technicianName || `tech-${index + 1}`,
            technicianName: s.technicianName,
            jobs: jobsForTechnician
        };
    });

    return {
        updatedSchedules: reconstructedSchedules,
        explanation: result.explanation || "Ecco la pianificazione aggiornata."
    };

  } catch (error) {
    console.error("Error modifying schedule:", error);
    throw new Error("Impossibile comunicare con l'assistente AI per modificare la pianificazione.");
  }
}
