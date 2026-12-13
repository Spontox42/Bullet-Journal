
"use client";

import React, { useState, useMemo, useEffect } from 'react';
import { format, startOfMonth, endOfMonth, eachDayOfInterval, getDay, isSameDay, addMonths, subMonths, differenceInDays, addDays, parseISO, isWithinInterval, isAfter, isBefore } from 'date-fns';
import { fr } from 'date-fns/locale';
import { usePathname } from 'next/navigation';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover"
import { ChevronLeft, ChevronRight, Trash2 } from 'lucide-react';
import { cn } from '@/lib/utils';
import { AnimatePresence, motion } from 'framer-motion';

type FlowLevel = 1 | 2 | 3; // 1: Heavy, 2: Medium, 3: Light
type CycleData = { [date: string]: FlowLevel };

interface CycleInfo {
    startDate: Date | null;
    cycleLength: number;
    ovulationDate: Date | null;
    lutealPhaseStartDate: Date | null;
}

const flowLevels: {level: FlowLevel, label: string, color: string}[] = [
    { level: 1, label: 'Abondant', color: 'bg-red-800' },
    { level: 2, label: 'Moyen', color: 'bg-red-600' },
    { level: 3, label: 'Léger', color: 'bg-red-400' },
]

const phaseColors = {
    follicular: 'bg-blue-300/80 dark:bg-blue-900/60',
    ovulation: 'bg-green-300/90 dark:bg-green-900/70',
    luteal: 'bg-orange-300/80 dark:bg-orange-900/60',
}

const phaseData = [
    { key: 'follicular', label: 'Folliculaire', color: phaseColors.follicular },
    { key: 'ovulation', label: 'Ovulation', color: phaseColors.ovulation },
    { key: 'luteal', label: 'Lutéale', color: phaseColors.luteal }
];

const getLocalStorageKey = (base: string) => `cycleTracker_${base}`;

export function CycleTracker({ title: defaultTitle, icon }: { title: string; icon: React.ReactNode; }) {
  const [currentDate, setCurrentDate] = useState(new Date());
  const [data, setData] = useState<CycleData>({});
  const [title, setTitle] = useState(defaultTitle);
  const pathname = usePathname();
  const [hydrated, setHydrated] = useState(false);

  useEffect(() => {
    try {
      const storedLabels = localStorage.getItem('trackerLabels');
      if (storedLabels) {
        const labels = JSON.parse(storedLabels);
        setTitle(labels[pathname] || defaultTitle);
      }
      const storedData = localStorage.getItem(getLocalStorageKey('data'));
      if (storedData) {
        setData(JSON.parse(storedData));
      }
    } catch (error) { console.error(error); }
    setHydrated(true);
  }, [pathname, defaultTitle]);

  useEffect(() => {
    if (hydrated) {
        try {
            localStorage.setItem(getLocalStorageKey('data'), JSON.stringify(data));
        } catch (error) {
            console.error("Failed to save to localStorage", error);
        }
    }
  }, [data, hydrated]);

  const firstDayOfMonth = useMemo(() => startOfMonth(currentDate), [currentDate]);
  const lastDayOfMonth = useMemo(() => endOfMonth(currentDate), [currentDate]);
  const daysInMonth = useMemo(() => eachDayOfInterval({ start: firstDayOfMonth, end: lastDayOfMonth }), [firstDayOfMonth, lastDayOfMonth]);
  const startingDayIndex = useMemo(() => (getDay(firstDayOfMonth) === 0 ? 6 : getDay(firstDayOfMonth) - 1), [firstDayOfMonth]);

  const cycleInfo = useMemo<CycleInfo>(() => {
    const sortedDates = Object.keys(data).sort((a, b) => a.localeCompare(b));
    if (sortedDates.length === 0) {
      return { startDate: null, cycleLength: 0, ovulationDate: null, lutealPhaseStartDate: null };
    }
  
    let mostRecentStartDate: Date | null = null;
    // Find the start of the most recent period
    for (let i = sortedDates.length - 1; i >= 0; i--) {
        const currentCycleDate = parseISO(sortedDates[i]);
        const prevDay = addDays(currentCycleDate, -1);
        const prevDayKey = format(prevDay, 'yyyy-MM-dd');
        
        if (!data[prevDayKey]) { // If the day before has no data, it's a start date
            mostRecentStartDate = currentCycleDate;
            break;
        }
    }
    
    // Fallback if every recorded day is consecutive
    if (!mostRecentStartDate) {
        mostRecentStartDate = parseISO(sortedDates[0]);
    }

    const cycleLength = differenceInDays(new Date(), mostRecentStartDate) + 1;
    const ovulationDate = addDays(mostRecentStartDate, 13);
    const lutealPhaseStartDate = addDays(mostRecentStartDate, 14);

    return {
        startDate: mostRecentStartDate,
        cycleLength,
        ovulationDate,
        lutealPhaseStartDate
    };
  }, [data]);


  const handleDataChange = (day: Date, newLevel: FlowLevel | undefined) => {
    const dayKey = format(day, 'yyyy-MM-dd');
    const newData = { ...data };
    if (newLevel) {
        newData[dayKey] = newLevel;
    } else {
        delete newData[dayKey];
    }
    setData(newData);
  };
  
  const getDayPhase = (day: Date): keyof typeof phaseColors | null => {
    if (!cycleInfo.startDate || !cycleInfo.ovulationDate) {
      return null;
    }
    if (isBefore(day, cycleInfo.startDate)) {
        return null;
    }
    
    // Day 14 is ovulation
    if (isSameDay(day, cycleInfo.ovulationDate)) {
        return 'ovulation';
    }

    // After day 14 is luteal phase
    if (isAfter(day, cycleInfo.ovulationDate)) {
        return 'luteal';
    }
    
    // From day 1 to 13 is follicular phase
    if (isWithinInterval(day, { start: cycleInfo.startDate, end: addDays(cycleInfo.ovulationDate, -1) })) {
        return 'follicular';
    }

    return null;
  }

  const DayCell = ({ day }: { day: Date }) => {
    const dayKey = format(day, 'yyyy-MM-dd');
    const level = data[dayKey];
    const isToday = isSameDay(day, new Date());
    const flowConfig = level ? flowLevels.find(fl => fl.level === level) : null;
    const phase = getDayPhase(day);
    
    return (
        <Popover>
            <PopoverTrigger asChild>
                 <motion.div
                    whileHover={{ scale: 1.05 }}
                    whileTap={{ scale: 0.95 }}
                    className={cn(
                        "aspect-square flex items-center justify-center rounded-lg cursor-pointer transition-colors hover:bg-muted/50 border",
                        isToday && "border-2 border-primary",
                        level && 'text-white font-bold',
                        flowConfig?.color,
                        !level && phase && phaseColors[phase]
                    )}
                >
                    <span className="text-lg">{format(day, 'd')}</span>
                </motion.div>
            </PopoverTrigger>
            <PopoverContent className="w-auto p-2">
                <div className="flex flex-col gap-1">
                    {flowLevels.map(fl => (
                        <Button
                            key={fl.level}
                            variant="ghost"
                            className="justify-start gap-2"
                            onClick={() => handleDataChange(day, fl.level)}
                        >
                            <div className={cn("size-4 rounded-full", fl.color)} />
                            <span>{fl.label}</span>
                        </Button>
                    ))}
                    <hr className="my-1" />
                    <Button
                        variant="ghost"
                        className="justify-start gap-2"
                        onClick={() => handleDataChange(day, undefined)}
                    >
                       <Trash2 className="size-4" />
                        <span>Effacer</span>
                    </Button>
                </div>
            </PopoverContent>
        </Popover>
    );
  };
  
  const Legend = () => (
     <Card className="bg-card/80 backdrop-blur-sm lg:col-span-2">
      <CardContent className="p-3">
        <div className="flex flex-wrap justify-center items-start gap-x-6 gap-y-2">
          <div className="flex flex-col items-center gap-2">
              <span className="text-sm font-semibold text-muted-foreground">Phases</span>
              <div className="flex items-center gap-4">
                {phaseData.map(phase => (
                    <div key={phase.key} className="flex flex-col items-center gap-1 text-xs">
                       <div className={cn("size-3 rounded-md", phase.color)} />
                       <span>{phase.label}</span>
                    </div>
                ))}
              </div>
          </div>

          <div className="border-l mx-2 h-10 self-center"></div>

          <div className="flex flex-col items-center gap-2">
               <span className="text-sm font-semibold text-muted-foreground">Flux</span>
              <div className="flex items-center gap-4">
                {flowLevels.map(fl => (
                    <div key={fl.level} className="flex flex-col items-center gap-1 text-xs">
                       <div className={cn("size-3 rounded-md", fl.color)} /> 
                       <span>{fl.label}</span>
                    </div>
                ))}
              </div>
          </div>
        </div>
      </CardContent>
    </Card>
  );

  const CalendarView = () => (
    <Card className="bg-card/80 backdrop-blur-sm">
      <CardHeader>
        <div className="flex flex-row items-center justify-between">
            <CardTitle className="font-headline tracking-wide text-2xl capitalize">
                {format(currentDate, 'MMMM yyyy', { locale: fr })}
            </CardTitle>
            <div className="flex gap-2">
                <Button variant="outline" size="icon" onClick={() => navigate('prev')}><ChevronLeft /></Button>
                <Button variant="outline" size="icon" onClick={() => navigate('next')}><ChevronRight /></Button>
            </div>
        </div>
      </CardHeader>
      <CardContent className="p-4 pt-0">
        <div className="grid grid-cols-7 gap-2 text-center font-medium text-muted-foreground text-sm">
          {['Lun', 'Mar', 'Mer', 'Jeu', 'Ven', 'Sam', 'Dim'].map(day => <div key={day}>{day}</div>)}
        </div>
        <div className="grid grid-cols-7 gap-2 mt-2">
          {Array.from({ length: startingDayIndex }).map((_, i) => <div key={`empty-${i}`} />)}
          <AnimatePresence>
            {daysInMonth.map(day => (
              <motion.div key={day.toString()} initial={{ opacity: 0, scale: 0.8 }} animate={{ opacity: 1, scale: 1 }} transition={{ duration: 0.3 }}>
                <DayCell day={day} />
              </motion.div>
            ))}
          </AnimatePresence>
        </div>
      </CardContent>
    </Card>
  );
  
  const CycleRecap = () => (
    <Card className="bg-card/80 backdrop-blur-sm">
        <CardHeader>
            <CardTitle className="font-headline tracking-wide text-lg">Résumé du cycle</CardTitle>
        </CardHeader>
        <CardContent className="space-y-4 text-sm">
            {cycleInfo.startDate ? (
                <>
                    <div>
                        <p className="text-muted-foreground">Jour du cycle</p>
                        <p className="font-bold text-lg">Jour {cycleInfo.cycleLength}</p>
                    </div>
                     <div>
                        <p className="text-muted-foreground">Début des règles</p>
                        <p className="font-semibold">{format(cycleInfo.startDate, 'd MMMM yyyy', { locale: fr })}</p>
                    </div>
                    <div>
                        <p className="text-muted-foreground">Ovulation estimée</p>
                        <p className="font-semibold">{cycleInfo.ovulationDate ? format(cycleInfo.ovulationDate, 'd MMMM yyyy', { locale: fr }) : 'N/A'}</p>
                    </div>
                    <div>
                        <p className="text-muted-foreground">Début de la phase lutéale</p>
                        <p className="font-semibold">{cycleInfo.lutealPhaseStartDate ? format(cycleInfo.lutealPhaseStartDate, 'd MMMM yyyy', { locale: fr }) : 'N/A'}</p>
                    </div>
                </>
            ) : (
                <p className="text-muted-foreground">Ajoutez vos jours de règles pour commencer le suivi.</p>
            )}
        </CardContent>
    </Card>
  );

  const navigate = (direction: 'prev' | 'next') => {
    setCurrentDate(current => addMonths(current, direction === 'prev' ? -1 : 1));
  };

  return (
    <div className="space-y-8">
      <header>
        <div>
          <h1 className="text-4xl font-bold font-headline tracking-tight flex items-center gap-3">
            {icon} {title}
          </h1>
        </div>
      </header>
      
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        <div className="lg:col-span-2 space-y-8">
          <Legend />
          <CalendarView />
        </div>
        <div className="lg:col-span-1">
          <CycleRecap />
        </div>
      </div>
    </div>
  );
}
