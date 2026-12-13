"use client";

import { CraftActivityTracker } from '@/components/CraftActivityTracker';
import { Pencil } from 'lucide-react';

export default function ActiviteManuelleTrackerPage() {
  return <CraftActivityTracker title="Activité Manuelle" icon={<Pencil className="text-primary" />} />;
}
