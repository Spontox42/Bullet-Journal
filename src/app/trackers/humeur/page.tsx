
import { TrackerPage } from '@/components/TrackerPage';
import { Smile } from 'lucide-react';

export default function HumeurTrackerPage() {
  return <TrackerPage title="Humeur" icon={<Smile className="text-primary" />} type="mood" />;
}
