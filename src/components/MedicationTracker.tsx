
"use client";

import React, { useState, useMemo, useEffect, useRef } from 'react';
import { usePathname } from 'next/navigation';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter, DialogClose } from "@/components/ui/dialog"
import { Plus, Trash2, Pencil, ChevronLeft, ChevronRight, Check, Sun, Clock, Moon, Bed } from 'lucide-react';
import { startOfWeek, addDays, format, addWeeks, subWeeks, isSameDay } from 'date-fns';
import { fr } from 'date-fns/locale';
import { cn } from '@/lib/utils';
import { AnimatePresence, motion } from 'framer-motion';
import { Checkbox } from '@/components/ui/checkbox';
import { Label } from '@/components/ui/label';

type TimeOfDay = 'morning' | 'noon' | 'evening' | 'bedtime';

interface Medication {
  id: string;
  name: string;
  dose: string;
  times: TimeOfDay[];
}

interface DayLog {
    morning?: boolean;
    noon?: boolean;
    evening?: boolean;
    bedtime?: boolean;
}

interface MedicationLog {
  [weekStartDate: string]: {
    [medicationId: string]: {
      [dayIndex: number]: DayLog;
    }
  }
}

const timeOfDayOptions: { id: TimeOfDay, label: string, icon: React.ReactNode }[] = [
    { id: 'morning', label: 'Matin', icon: <Sun className="size-4" /> },
    { id: 'noon', label: 'Midi', icon: <Clock className="size-4" /> },
    { id: 'evening', label: 'Soir', icon: <Moon className="size-4" /> },
    { id: 'bedtime', label: 'Couché', icon: <Bed className="size-4" /> },
];

const getLocalStorageKey = (base: string) => `medicationTracker_v2_${base}`;

export function MedicationTracker({ title: defaultTitle, icon }: { title: string; icon: React.ReactNode; }) {
  const [medications, setMedications] = useState<Medication[]>([]);
  const [log, setLog] = useState<MedicationLog>({});
  
  const [isDialogOpen, setIsDialogOpen] = useState(false);
  const [editingMedication, setEditingMedication] = useState<Medication | null>(null);
  const [medicationName, setMedicationName] = useState('');
  const [medicationDose, setMedicationDose] = useState('');
  const [medicationTimes, setMedicationTimes] = useState<TimeOfDay[]>([]);

  const [currentDate, setCurrentDate] = useState(new Date());
  const [title, setTitle] = useState(defaultTitle);
  const pathname = usePathname();
  const [hydrated, setHydrated] = useState(false);

  const lastClickedRef = useRef<{ medId: string, dayIndex: number, time: TimeOfDay } | null>(null);
  
  const firstDayOfWeek = useMemo(() => startOfWeek(currentDate, { weekStartsOn: 1 }), [currentDate]);
  const daysInWeek = useMemo(() => Array.from({ length: 7 }).map((_, i) => addDays(firstDayOfWeek, i)), [firstDayOfWeek]);
  const weekKey = useMemo(() => format(firstDayOfWeek, 'yyyy-MM-dd'), [firstDayOfWeek]);

  useEffect(() => {
    try {
      const storedLabels = localStorage.getItem('trackerLabels');
      if (storedLabels) {
        const labels = JSON.parse(storedLabels);
        setTitle(labels[pathname] || defaultTitle);
      }
      const storedMedications = localStorage.getItem(getLocalStorageKey('medications'));
      if (storedMedications) {
          const meds: Medication[] = JSON.parse(storedMedications);
          // Ensure `times` property exists
          setMedications(meds.map(m => ({ ...m, times: m.times || [] })));
      }
      const storedLog = localStorage.getItem(getLocalStorageKey('log'));
      if (storedLog) {
          setLog(JSON.parse(storedLog));
      }
    } catch (error) { console.error(error); }
    setHydrated(true);
  }, [pathname, defaultTitle]);

  useEffect(() => {
    if (hydrated) {
        try {
            localStorage.setItem(getLocalStorageKey('medications'), JSON.stringify(medications));
            localStorage.setItem(getLocalStorageKey('log'), JSON.stringify(log));
        } catch (error) {
            console.error("Failed to save to localStorage", error);
        }
    }
  }, [medications, log, hydrated]);
  
  const openEditDialog = (med: Medication | null) => {
    setEditingMedication(med);
    setMedicationName(med ? med.name : '');
    setMedicationDose(med ? med.dose : '');
    setMedicationTimes(med ? med.times : []);
    setIsDialogOpen(true);
  }

  const handleSave = () => {
    if (medicationName.trim() === '') return;

    if (editingMedication) {
      setMedications(meds => meds.map(m => m.id === editingMedication.id ? { ...m, name: medicationName, dose: medicationDose, times: medicationTimes } : m));
    } else {
      const newMed: Medication = {
        id: Date.now().toString(),
        name: medicationName,
        dose: medicationDose,
        times: medicationTimes,
      };
      setMedications(meds => [...meds, newMed]);
    }
    setIsDialogOpen(false);
  }
  
  const handleDelete = (id: string) => {
    setMedications(meds => meds.filter(m => m.id !== id));
    // Optionally, clean up log data for this medication
  }
  
   const handleTimeToggle = (time: TimeOfDay) => {
    setMedicationTimes(prev => 
        prev.includes(time) ? prev.filter(t => t !== time) : [...prev, time]
    );
  };

  const handleCheck = (medId: string, dayIndex: number, time: TimeOfDay, e: React.MouseEvent) => {
    const isShiftPressed = e.shiftKey;
    const currentLogState = log[weekKey]?.[medId]?.[dayIndex]?.[time] || false;
    
    setLog(prevLog => {
      const newLog = { ...prevLog };
      if (!newLog[weekKey]) newLog[weekKey] = {};
      if (!newLog[weekKey][medId]) newLog[weekKey][medId] = {};
      const weekMedLog = newLog[weekKey][medId];
      if (!weekMedLog[dayIndex]) weekMedLog[dayIndex] = {};
      
      const newState = !currentLogState;
      weekMedLog[dayIndex][time] = newState;

      if (isShiftPressed && lastClickedRef.current && lastClickedRef.current.medId === medId && lastClickedRef.current.time === time) {
        const start = Math.min(lastClickedRef.current.dayIndex, dayIndex);
        const end = Math.max(lastClickedRef.current.dayIndex, dayIndex);
        for (let i = start; i <= end; i++) {
          if (!weekMedLog[i]) weekMedLog[i] = {};
          weekMedLog[i][time] = newState;
        }
      }
      
      newLog[weekKey][medId] = weekMedLog;
      return newLog;
    });

    lastClickedRef.current = { medId, dayIndex, time };
  }

  const navigate = (direction: 'prev' | 'next') => {
    setCurrentDate(current => direction === 'prev' ? subWeeks(current, 1) : addWeeks(current, 1));
  }
  
  return (
    <div className="space-y-8">
      <header className="flex flex-col md:flex-row md:items-center md:justify-between">
        <div>
          <h1 className="text-4xl font-bold font-headline tracking-tight flex items-center gap-3">
            {icon} {title}
          </h1>
          <p className="text-muted-foreground mt-2">
            Suivez votre prise de médicaments et vitamines pour la semaine.
          </p>
        </div>
        <div className="flex gap-2 mt-4 md:mt-0">
          <Button variant="outline" size="icon" onClick={() => navigate('prev')}>
            <ChevronLeft />
          </Button>
          <Button variant="outline" size="icon" onClick={() => navigate('next')}>
            <ChevronRight />
          </Button>
        </div>
      </header>
      
      <Card className="bg-card/80 backdrop-blur-sm">
        <CardHeader>
          <div className="flex justify-between items-center">
            <div>
              <CardTitle>Semaine du {format(firstDayOfWeek, 'd MMMM yyyy', { locale: fr })}</CardTitle>
            </div>
            <Button onClick={() => openEditDialog(null)}>
              <Plus className="mr-2 size-4"/> Ajouter un médicament
            </Button>
          </div>
        </CardHeader>
        <CardContent>
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="border-b">
                  <th className="p-3 text-left font-semibold min-w-[200px]">Médicament</th>
                  <th className="p-3 text-left font-semibold min-w-[150px]">Dose</th>
                  {daysInWeek.map((day, i) => (
                    <th key={i} className={cn("p-3 text-center font-semibold min-w-[140px]", hydrated && isSameDay(day, new Date()) && "text-primary")}>
                      <div className="capitalize">{format(day, 'eee', { locale: fr })}</div>
                      <div>{format(day, 'd')}</div>
                    </th>
                  ))}
                  <th className="p-3 text-center font-semibold min-w-[100px]">Total</th>
                  <th className="p-3 w-16"></th>
                </tr>
              </thead>
              <tbody>
                <AnimatePresence>
                  {medications.map((med) => {
                     const totalProgrammed = med.times.length * 7;
                     const totalCompleted = daysInWeek.reduce((acc, day, dayIndex) => {
                       const dayLog = log[weekKey]?.[med.id]?.[dayIndex] || {};
                       return acc + med.times.filter(time => dayLog[time]).length;
                     }, 0);

                    return (
                      <motion.tr 
                        key={med.id} 
                        className="border-b"
                        layout
                        initial={{ opacity: 0 }}
                        animate={{ opacity: 1 }}
                        exit={{ opacity: 0, x: -20, transition: { duration: 0.2 } }}
                      >
                        <td className="p-3 font-medium">{med.name}</td>
                        <td className="p-3 text-muted-foreground">{med.dose}</td>
                        {daysInWeek.map((day, dayIndex) => {
                          const dayLog = log[weekKey]?.[med.id]?.[dayIndex] || {};
                          return (
                            <td key={dayIndex} className="p-3 text-center">
                              <div className="flex items-center justify-center gap-2">
                                  {timeOfDayOptions.map(timeOpt => (
                                      med.times.includes(timeOpt.id) && (
                                          <button
                                            key={timeOpt.id}
                                            onClick={(e) => handleCheck(med.id, dayIndex, timeOpt.id, e)}
                                            className={cn("p-1 rounded-full transition-colors", dayLog[timeOpt.id] ? "bg-primary text-primary-foreground" : "hover:bg-muted")}
                                            aria-label={`${timeOpt.label} - ${med.name} - ${format(day, 'd MMM')}`}
                                          >
                                              {timeOpt.icon}
                                          </button>
                                      )
                                  ))}
                              </div>
                            </td>
                          )
                        })}
                        <td className="p-3 text-center font-medium">
                          {totalCompleted}/{totalProgrammed}
                        </td>
                        <td className="p-3 text-center">
                          <div className="flex items-center justify-center">
                            <Button variant="ghost" size="icon" onClick={() => openEditDialog(med)}><Pencil className="size-4" /></Button>
                            <Button variant="ghost" size="icon" onClick={() => handleDelete(med.id)}><Trash2 className="size-4 text-destructive" /></Button>
                          </div>
                        </td>
                      </motion.tr>
                    );
                  })}
                </AnimatePresence>
              </tbody>
            </table>
          </div>
          {medications.length === 0 && (
            <div className="text-center py-12 text-muted-foreground">
              <p>Aucun médicament ajouté pour le moment.</p>
              <Button variant="link" onClick={() => openEditDialog(null)}>Commencez par en ajouter un.</Button>
            </div>
          )}
        </CardContent>
      </Card>
      
      <Dialog open={isDialogOpen} onOpenChange={setIsDialogOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>{editingMedication ? 'Modifier le médicament' : 'Ajouter un médicament'}</DialogTitle>
          </DialogHeader>
          <div className="py-4 space-y-4">
            <Input 
              placeholder="Nom du médicament ou vitamine"
              value={medicationName}
              onChange={e => setMedicationName(e.target.value)}
            />
            <Input 
              placeholder="Dosage (ex: 500mg, 1 comprimé)"
              value={medicationDose}
              onChange={e => setMedicationDose(e.target.value)}
            />
             <div>
                <Label>Moments de la prise</Label>
                <div className="flex flex-wrap gap-2 mt-2">
                    {timeOfDayOptions.map(timeOpt => (
                        <div key={timeOpt.id} className="flex items-center gap-2 p-2 border rounded-md">
                            <Checkbox
                                id={`time-${timeOpt.id}`}
                                checked={medicationTimes.includes(timeOpt.id)}
                                onCheckedChange={() => handleTimeToggle(timeOpt.id)}
                            />
                            <Label htmlFor={`time-${timeOpt.id}`} className="flex items-center gap-1 cursor-pointer">
                                {timeOpt.icon}
                                {timeOpt.label}
                            </Label>
                        </div>
                    ))}
                </div>
            </div>
          </div>
          <DialogFooter>
            <DialogClose asChild><Button variant="ghost">Annuler</Button></DialogClose>
            <Button onClick={handleSave}>Sauvegarder</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}
