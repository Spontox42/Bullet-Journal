
import { parseISO, startOfDay } from 'date-fns';

export const getPapiersPersoStorageKey = () => 'papiersPerso_v1_formOnly';

export const initialPaperData = {
  identite: { numero: '', dateEmission: '', dateExpiration: '' },
  passeport: { numero: '', dateEmission: '', dateExpiration: '' },
  permis: { numero: '', dateObtention: '', categories: '', nbPoints: '' },
  vitale: { numero: '' },
  mutuelle: { nom: '', numeroAdherent: '', validite: '' },
};

export type PaperData = typeof initialPaperData;

export interface ExpirationEvent {
  name: string;
  date: Date;
}

export function getPapiersPersoData(): PaperData {
  if (typeof window === 'undefined') {
    return initialPaperData;
  }
  try {
    const savedData = localStorage.getItem(getPapiersPersoStorageKey());
    if (savedData) {
      const parsedData = JSON.parse(savedData);
      const mergedData = { ...initialPaperData };
      for (const section in mergedData) {
        if (parsedData[section]) {
          Object.assign(mergedData[section as keyof PaperData], parsedData[section]);
        }
      }
      return mergedData;
    }
  } catch (error) {
    console.error("Failed to load from localStorage", error);
  }
  return initialPaperData;
}


export function getExpirationEvents(): ExpirationEvent[] {
  if (typeof window === 'undefined') {
    return [];
  }

  const events: ExpirationEvent[] = [];
  const data = getPapiersPersoData();

  const tryAddEvent = (name: string, dateStr: string) => {
    if (!dateStr) return;
    try {
      const parsed = parseISO(dateStr);
      if (isNaN(parsed.getTime())) {
        console.error(`Invalid expiration date for "${name}": "${dateStr}"`);
        return;
      }
      events.push({
        name,
        date: startOfDay(parsed),
      });
    } catch (error) {
      console.error(`Failed to parse expiration date for "${name}": "${dateStr}"`, error);
    }
  };

  tryAddEvent('Carte d\'identité', data.identite.dateExpiration);
  tryAddEvent('Passeport', data.passeport.dateExpiration);
  tryAddEvent('Mutuelle', data.mutuelle.validite);

  return events;
}
