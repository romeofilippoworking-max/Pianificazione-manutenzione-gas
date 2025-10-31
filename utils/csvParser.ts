import { Job } from '../types';

// Map of expected CSV headers (normalized for flexibility) to Job interface keys
const HEADER_MAP: { [key: string]: keyof Job } = {
  'pod': 'pod',
  'ordine': 'ordine',
  'giornoagenda': 'giornoAgenda',
  'fascia': 'fascia',
  'tecnologia': 'tecnologia',
  'indirizzo': 'indirizzo',
  'numerocivico': 'numeroCivico',
  'comune': 'comune',
};

// Function to normalize header text (lowercase, remove spaces and quotes)
const normalizeHeader = (header: string): string => 
  header.toLowerCase().replace(/[\s"']+/g, '');

export function parseCsv(fileContent: string): Job[] {
  const lines = fileContent.trim().split(/\r\n|\n/);
  if (lines.length < 2) {
    throw new Error("Il file CSV è vuoto o contiene solo l'intestazione.");
  }

  let headerLine = lines.shift()!;
  // Remove BOM (Byte Order Mark) if it exists at the beginning of the file
  if (headerLine.charCodeAt(0) === 0xFEFF) {
    headerLine = headerLine.substring(1);
  }

  // Auto-detect delimiter by checking the header line
  const potentialDelimiters = [',', ';', '\t'];
  let delimiter = ',';
  let maxCount = 0;

  potentialDelimiters.forEach(d => {
    // We need to escape the delimiter if it's a special regex character
    const regex = new RegExp(d.replace(/[-\/\\^$*+?.()|[\]{}]/g, '\\$&'), 'g');
    const count = (headerLine.match(regex) || []).length;
    if (count > maxCount) {
        maxCount = count;
        delimiter = d;
    }
  });


  const headers = headerLine.split(delimiter).map(h => h.trim());

  const columnIndexMap: { [key in keyof Job]?: number } = {};
  
  headers.forEach((header, index) => {
    const normalized = normalizeHeader(header);
    const jobKey = HEADER_MAP[normalized];
    if (jobKey) {
      columnIndexMap[jobKey] = index;
    }
  });
  
  // Verify that essential columns were found
  const requiredKeys: (keyof Job)[] = ['pod', 'indirizzo', 'comune'];
  const missingKeys = requiredKeys.filter(key => columnIndexMap[key] === undefined);

  if (missingKeys.length > 0) {
      throw new Error(`Intestazioni CSV non valide. Assicurati che il file contenga almeno le seguenti colonne: POD, Indirizzo, Comune. Colonne mancanti rilevate: ${missingKeys.join(', ')}.`);
  }

  return lines.map((line, rowIndex) => {
    const values = line.split(delimiter);
    
    if (values.length < headers.length) {
        // Skip empty lines
        if (values.length === 1 && values[0].trim() === '') return null;
        console.warn(`La riga ${rowIndex + 2} ha meno colonne dell'intestazione. Sarà ignorata.`);
        return null;
    }

    const job: Partial<Job> = {};
    for (const key in columnIndexMap) {
        const jobKey = key as keyof Job;
        const index = columnIndexMap[jobKey];
        if (index !== undefined && values[index]) {
            (job as any)[jobKey] = values[index].trim().replace(/"/g, '');
        } else {
             (job as any)[jobKey] = ''; // ensure all properties exist
        }
    }

    if (!job.pod) {
      console.warn(`La riga ${rowIndex + 2} non ha un POD e sarà ignorata.`);
      return null;
    }
    
    // Use POD as the unique ID
    job.id = job.pod;

    return job as Job;
  }).filter((job): job is Job => job !== null); // Filter out any null (skipped) rows
}