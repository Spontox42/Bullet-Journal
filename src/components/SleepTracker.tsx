
"use client";

import { useState, useMemo, useEffect } from 'react';
import { format, startOfWeek, endOfWeek, eachDayOfInterval, addWeeks, subWeeks, isSameDay } from 'date-fns';
import { fr } from 'date-fns/locale';
import { usePathname } from 'next/navigation';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { ChevronLeft, ChevronRight, Clock, Trash2, Target, Sigma } from 'lucide-react';
import { Slider } from '@/components/ui/slider';
import { cn } from '@/lib/utils';
import { AnimatePresence, motion } from 'framer-motion';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription, DialogClose, DialogTrigger } from '@/components/ui/dialog';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';

type SleepInterval = [number, number];
type SleepData = { [date: string]: SleepInterval[] };

const getLocalStorageKey = (base: string) => `sleepTracker_${base}`;

export function SleepTracker({ title: defaultTitle, icon }: { title: string; icon: React.ReactNode; }) {
  const [currentDate, setCurrentDate] = useState(new Date());
  const [data, setData] = useState<SleepData>({});
  const [editingDayKey, setEditingDayKey] = useState<string | null>(null);
  const [title, setTitle] = useState(defaultTitle);
  const [sleepGoal, setSleepGoal] = useState<number | undefined>(8);
  const pathname = usePathname();
  const [hydrated, setHydrated] = useState(false);

  useEffect(() => {
    try {
      const storedLabels = localStorage.getItem('trackerLabels');
      if (storedLabels) {
        const labels = JSON.parse(storedLabels);
        if (labels[pathname]) {
          setTitle(labels[pathname]);
        } else {
            setTitle(defaultTitle);
        }
      } else {
         setTitle(defaultTitle);
      }
      const storedData = localStorage.getItem(getLocalStorageKey('data'));
      if (storedData) {
        setData(JSON.parse(storedData));
      }
      const storedGoal = localStorage.getItem(getLocalStorageKey('goal'));
      if (storedGoal) {
        setSleepGoal(parseFloat(storedGoal));
      }
    } catch (error) {
      console.error("Could not read from localStorage", error);
      setTitle(defaultTitle);
    }
    setHydrated(true);
  }, [pathname, defaultTitle]);

  useEffect(() => {
    if (hydrated) {
        try {
            localStorage.setItem(getLocalStorageKey('data'), JSON.stringify(data));
            if (sleepGoal !== undefined) {
                localStorage.setItem(getLocalStorageKey('goal'), sleepGoal.toString());
            } else {
                localStorage.removeItem(getLocalStorageKey('goal'));
            }
        } catch (error) {
            console.error("Failed to save to localStorage", error);
        }
    }
  }, [data, sleepGoal, hydrated]);

  const firstDayOfWeek = useMemo(() => startOfWeek(currentDate, { weekStartsOn: 1 }), [currentDate]);
  const lastDayOfWeek = useMemo(() => endOfWeek(currentDate, { weekStartsOn: 1 }), [currentDate]);
  const daysInWeek = useMemo(() => eachDayOfInterval({ start: firstDayOfWeek, end: lastDayOfWeek }), [firstDayOfWeek, lastDayOfWeek]);

  const handleDataChange = (dayKey: string, intervals: SleepInterval[]) => {
    if (intervals.length === 0) {
      const newData = { ...data };
      delete newData[dayKey];
      setData(newData);
    } else {
      setData(prev => ({ 
          ...prev, 
          [dayKey]: intervals.sort((a, b) => a[0] - b[0]) 
      }));
    }
  };
  
  const navigate = (direction: 'prev' | 'next') => {
    setCurrentDate(addWeeks(currentDate, direction === 'prev' ? -1 : 1));
  }
  
  const weeklyTotalSleep = useMemo(() => {
      return daysInWeek.reduce((total, day) => {
          const dayKey = format(day, 'yyyy-MM-dd');
          const intervals = data[dayKey] || [];
          const dayTotal = intervals.reduce((daySum, interval) => daySum + (interval[1] - interval[0]), 0);
          return total + dayTotal;
      }, 0);
  }, [data, daysInWeek]);
  
  const isWeeklyGoalMet = sleepGoal !== undefined && weeklyTotalSleep >= sleepGoal * 7;

  const TimeInputDialog = ({ dayKey }: { dayKey: string }) => {
    const [startHour, setStartHour] = useState('');
    const [startMinute, setStartMinute] = useState('');
    const [endHour, setEndHour] = useState('');
    const [endMinute, setEndMinute] = useState('');

    const handleSave = () => {
      const h1 = parseInt(startHour, 10);
      const m1 = parseInt(startMinute, 10) || 0;
      const h2 = parseInt(endHour, 10);
      const m2 = parseInt(endMinute, 10) || 0;

      if (isNaN(h1) || isNaN(h2) || h1 < 0 || h1 > 24 || h2 < 0 || h2 > 24 || m1 < 0 || m1 > 59 || m2 < 0 || m2 > 59) {
        return;
      }
        
      const startValue = h1 + m1 / 60;
      const endValue = h2 + m2 / 60;

      if (startValue >= endValue) return;

      const intervals = data[dayKey] || [];
      const newIntervals = [...intervals, [startValue, endValue] as SleepInterval];
      handleDataChange(dayKey, newIntervals);
    };

    return (
        <DialogContent>
            <DialogHeader>
                <DialogTitle>Saisir l'heure de sommeil</DialogTitle>
                <DialogDescription>
                    Entrez manuellement l'heure de début et de fin.
                </DialogDescription>
            </DialogHeader>
            <div className="grid grid-cols-2 gap-4">
                <div className="space-y-2">
                    <label className="text-sm font-medium">Début</label>
                    <div className="flex items-center gap-2">
                        <Input type="number" min="0" max="24" placeholder="HH" value={startHour} onChange={e => setStartHour(e.target.value)} />
                        <span>:</span>
                        <Input type="number" min="0" max="59" placeholder="MM" value={startMinute} onChange={e => setStartMinute(e.target.value)} />
                    </div>
                </div>
                <div className="space-y-2">
                    <label className="text-sm font-medium">Fin</label>
                    <div className="flex items-center gap-2">
                        <Input type="number" min="0" max="24" placeholder="HH" value={endHour} onChange={e => setEndHour(e.target.value)} />
                        <span>:</span>
                        <Input type="number" min="0" max="59" placeholder="MM" value={endMinute} onChange={e => setEndMinute(e.target.value)} />
                    </div>
                </div>
            </div>
            <div className="flex justify-end gap-2">
                <DialogClose asChild>
                    <Button variant="ghost">Annuler</Button>
                </DialogClose>
                <DialogClose asChild>
                    <Button onClick={handleSave}>Sauvegarder</Button>
                </DialogClose>
            </div>
        </DialogContent>
    )
  }

  const DayRow = ({ day }: { day: Date }) => {
    const dayKey = format(day, 'yyyy-MM-dd');
    const intervals = data[dayKey] || [];
    const totalSleepDuration = intervals.reduce((total, interval) => total + (interval[1] - interval[0]), 0);
    const isToday = isSameDay(day, new Date());
    const isEditing = editingDayKey === dayKey;
    const isGoalMet = sleepGoal !== undefined && totalSleepDuration >= sleepGoal;

    const updateInterval = (index: number, newInterval: SleepInterval) => {
        const newIntervals = [...intervals];
        newIntervals[index] = newInterval;
        handleDataChange(dayKey, newIntervals);
    }
    
    const removeInterval = (index: number) => {
        const newIntervals = intervals.filter((_, i) => i !== index);
        handleDataChange(dayKey, newIntervals);
    }

    return (
      <Dialog>
      <motion.div
        initial={{ opacity: 0, x: -20 }}
        animate={{ opacity: 1, x: 0 }}
        transition={{ duration: 0.3 }}
        className={cn(
          "flex flex-col gap-2 p-3 rounded-lg transition-colors",
           hydrated && isToday ? "bg-primary/10" : "hover:bg-muted/50",
           isGoalMet && "bg-green-500/10"
        )}
      >
        <div className="flex items-center gap-4">
            <div className={cn("flex flex-col items-center w-12", hydrated && isToday && "font-bold text-primary")}>
              <span className="text-sm font-medium">{format(day, 'eee', { locale: fr })}</span>
              <span className="text-xl">{format(day, 'd', { locale: fr })}</span>
            </div>
            <div className="flex-grow">
              <div className="relative h-6 w-full">
                 <div className="absolute top-1/2 -translate-y-1/2 h-2 w-full bg-muted rounded-full overflow-hidden">
                     {intervals.map((interval, index) => {
                        const duration = interval[1] - interval[0];
                        if (duration <= 0) return null;
                        return (
                             <div 
                                key={index}
                                className={cn("absolute h-full", isGoalMet ? "bg-green-500" : "bg-yellow-400")}
                                style={{
                                    left: `${(interval[0] / 24) * 100}%`,
                                    width: `${(duration / 24) * 100}%`
                                }}
                            />
                        )
                     })}
                 </div>
              </div>
              <div className="flex justify-between text-xs text-muted-foreground mt-1 px-1">
                <span>0h</span>
                <span>6h</span>
                <span>12h</span>
                <span>18h</span>
                <span>24h</span>
              </div>
            </div>
            <div className="w-24 text-right">
              {totalSleepDuration > 0 && (
                <span className={cn("text-sm font-medium", isGoalMet ? "text-green-600 font-bold" : "text-foreground")}>
                  {totalSleepDuration.toFixed(1).replace('.', 'h')}
                </span>
              )}
            </div>
             <Button variant="ghost" size="sm" onClick={() => setEditingDayKey(isEditing ? null : dayKey)}>
                {isEditing ? 'OK' : 'Modifier'}
            </Button>
        </div>
        
        <AnimatePresence>
        {isEditing && (
            <motion.div 
                className="pl-16 space-y-4"
                initial={{ opacity: 0, height: 0 }}
                animate={{ opacity: 1, height: 'auto' }}
                exit={{ opacity: 0, height: 0 }}
            >
                {intervals.map((interval, index) => (
                    <motion.div 
                        key={index} 
                        className="flex items-center gap-4"
                        initial={{ opacity: 0, y: -10 }}
                        animate={{ opacity: 1, y: 0 }}
                        exit={{ opacity: 0, x: -20 }}
                    >
                        <div className="flex-grow">
                            <Slider
                                value={interval}
                                onValueChange={(newValue) => updateInterval(index, [newValue[0], newValue[1]])}
                                max={24}
                                step={0.5}
                            />
                        </div>
                        <div className="w-24 text-right">
                            <span className="text-sm font-mono">
                                {interval[0].toFixed(1).padStart(4, '0')}h - {interval[1].toFixed(1).padStart(4, '0')}h
                            </span>
                        </div>
                         <Button variant="ghost" size="icon" onClick={() => removeInterval(index)}>
                            <Trash2 className="size-4 text-destructive" />
                        </Button>
                    </motion.div>
                ))}
                <div className="flex gap-2">
                     <DialogTrigger asChild>
                        <Button variant="outline" size="sm">
                            <Clock className="mr-2 size-4" /> Saisir l'heure
                        </Button>
                    </DialogTrigger>
                </div>
            </motion.div>
        )}
        </AnimatePresence>
      </motion.div>
      <TimeInputDialog dayKey={dayKey} />
      </Dialog>
    );
  }

  return (
    <div className="space-y-8">
       <header className="flex flex-col md:flex-row md:items-center md:justify-between">
          <div>
            <h1 className="text-4xl font-bold font-headline tracking-tight flex items-center gap-3">
                {icon} {title}
            </h1>
            <p className="text-muted-foreground mt-2">
               {format(firstDayOfWeek, 'd MMMM', { locale: fr })} - {format(lastDayOfWeek, 'd MMMM yyyy', { locale: fr })}
            </p>
         </div>
          <div className="flex items-center gap-4 mt-4 md:mt-0">
             <div className="flex items-center gap-2">
                <Label htmlFor="sleep-goal" className="flex items-center gap-1.5 shrink-0">
                    <Target className="size-4" /> Objectif
                </Label>
                <Input
                    id="sleep-goal"
                    type="number"
                    value={sleepGoal ?? ''}
                    onChange={(e) => setSleepGoal(e.target.value ? parseFloat(e.target.value) : undefined)}
                    className="w-24"
                    placeholder="Ex: 8"
                />
            </div>
            <div className="flex gap-2">
                <Button variant="outline" size="icon" onClick={() => navigate('prev')}>
                <ChevronLeft />
                </Button>
                <Button variant="outline" size="icon" onClick={() => navigate('next')}>
                <ChevronRight />
                </Button>
            </div>
          </div>
      </header>
      
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        <div className="lg:col-span-2">
            <Card className="bg-card/80 backdrop-blur-sm">
                <CardHeader>
                    <CardTitle className="flex justify-between items-center">
                        <span>Calendrier du sommeil</span>
                        <span className="text-sm font-normal text-muted-foreground">Cliquez sur une ligne pour modifier.</span>
                    </CardTitle>
                </CardHeader>
                <CardContent className="p-4 space-y-2">
                    {daysInWeek.map(day => (
                        <DayRow key={day.toISOString()} day={day} />
                    ))}
                </CardContent>
            </Card>
        </div>
        <div className="lg:col-span-1">
             <Card>
                <CardHeader>
                    <CardTitle>Récapitulatif de la semaine</CardTitle>
                </CardHeader>
                <CardContent className="space-y-4">
                    <div className={cn("flex items-center gap-4 p-4 rounded-lg", isWeeklyGoalMet ? "bg-green-500/10" : "bg-muted/50")}>
                        <Sigma className="size-8 text-primary" />
                        <div>
                            <p className="text-muted-foreground">Total de sommeil</p>
                            <p className={cn("text-2xl font-bold", isWeeklyGoalMet && "text-green-600")}>
                                {weeklyTotalSleep.toFixed(1).replace('.', 'h')}
                                {sleepGoal !== undefined && <span className="text-base font-normal text-muted-foreground"> / {(sleepGoal * 7).toFixed(0)}h</span>}
                            </p>
                        </div>
                    </div>
                </CardContent>
            </Card>
        </div>
      </div>
    </div>
  );
}
