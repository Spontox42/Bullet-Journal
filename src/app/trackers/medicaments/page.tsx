
import { MedicationTracker } from '@/components/MedicationTracker';
import { Pill } from 'lucide-react';

export default function MedicamentsTrackerPage() {
  return <MedicationTracker title="Médicaments" icon={<Pill className="text-primary" />} />;
}
