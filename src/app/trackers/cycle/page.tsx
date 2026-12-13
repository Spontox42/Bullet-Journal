
import { CycleTracker } from '@/components/CycleTracker';
import { Droplets } from 'lucide-react';

export default function CycleTrackerPage() {
  return <CycleTracker title="Cycle" icon={<Droplets className="text-primary" />} />;
}
