
import { CleaningTracker } from '@/components/CleaningTracker';
import { Home } from 'lucide-react';

export default function MenageTrackerPage() {
  return <CleaningTracker title="Ménage" icon={<Home className="text-primary" />} />;
}
