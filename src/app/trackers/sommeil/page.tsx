
import { SleepTracker } from '@/components/SleepTracker';
import { Moon } from 'lucide-react';

export default function SommeilTrackerPage() {
  return <SleepTracker title="Suivi du Sommeil" icon={<Moon className="text-primary" />} />;
}
