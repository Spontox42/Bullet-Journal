
"use client";

import React, { useState, useMemo, useEffect } from 'react';
import { format, startOfMonth, endOfMonth, eachDayOfInterval, getDay, isSameDay, addMonths, subMonths, getDaysInMonth } from 'date-fns';
import { fr } from 'date-fns/locale';
import { usePathname } from 'next/navigation';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { ChevronLeft, ChevronRight, Sun, Moon } from 'lucide-react';
import { cn } from '@/lib/utils';
import { AnimatePresence, motion } from 'framer-motion';

type SkinCareData = { [date: string]: { morning?: boolean; evening?: boolean } };

const getLocalStorageKey = (base: string) => `skinCareTracker_${base}`;

export function SkinCareTracker({ title: defaultTitle, icon }: { title: string; icon: React.ReactNode; }) {
  const [currentDate, setCurrentDate] = useState(new Date());
  const [data, setData] = useState<SkinCareData>({});
  const [title, setTitle] = useState(defaultTitle);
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
        } catch (error) {
            console.error("Failed to save to localStorage", error);
        }
    }
  }, [data, hydrated]);

  const firstDayOfMonth = useMemo(() => startOfMonth(currentDate), [currentDate]);
  const lastDayOfMonth = useMemo(() => endOfMonth(currentDate), [currentDate]);
  const daysInMonth = useMemo(() => eachDayOfInterval({ start: firstDayOfMonth, end: lastDayOfMonth }), [firstDayOfMonth, lastDayOfMonth]);
  const startingDayIndex = useMemo(() => (getDay(firstDayOfMonth) === 0 ? 6 : getDay(firstDayOfMonth) - 1), [firstDayOfMonth]);
  
  const weekDays = ['Lun', 'Mar', 'Mer', 'Jeu', 'Ven', 'Sam', 'Dim'];

  const handleDataChange = (day: Date, part: 'morning' | 'evening') => {
    const dayKey = format(day, 'yyyy-MM-dd');
    const dayData = data[dayKey] || {};
    const newData = {
        ...data,
        [dayKey]: {
            ...dayData,
            [part]: !dayData[part]
        }
    };
    // Cleanup if both are false/undefined
    if (!newData[dayKey].morning && !newData[dayKey].evening) {
        delete newData[dayKey];
    }
    setData(newData);
  };

  const DayCell = ({ day }: { day: Date }) => {
    const dayKey = format(day, 'yyyy-MM-dd');
    const value = data[dayKey] || {};
    const isToday = isSameDay(day, new Date());

    const renderPart = (part: 'morning' | 'evening', icon: React.ReactNode) => {
        const partValue = value[part];
        
        return (
             <div 
                onClick={() => handleDataChange(day, part)}
                className={cn(
                    "flex-1 w-full border-t transition-colors relative p-1 text-xs overflow-hidden",
                    partValue ? 'bg-primary/80 text-primary-foreground' : 'bg-card text-foreground',
                     part === 'morning' ? 'border-b' : ''
                )}
            >
                {icon}
            </div>
        )
    }

    return (
        <div className={cn("aspect-[4/5] flex flex-col rounded-lg overflow-hidden border cursor-pointer transition-colors hover:bg-muted", hydrated && isToday && "border-2 border-primary")}>
            <div className="flex-none text-center py-1 text-sm font-medium">{format(day, 'd')}</div>
            <div className="flex-grow flex flex-col">
                {renderPart('morning', <Sun className="size-3 absolute top-1 right-1 opacity-50"/>)}
                {renderPart('evening', <Moon className="size-3 absolute top-1 right-1 opacity-50"/>)}
            </div>
        </div>
    )
  }

  const CalendarView = () => {
    return (
        <Card className="bg-card/80 backdrop-blur-sm">
            <CardContent className="p-4">
                <div className="grid grid-cols-7 gap-2 text-center font-medium text-muted-foreground text-sm">
                {weekDays.map(day => <div key={day}>{day}</div>)}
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
    )
  }

  const MonthlyRecap = () => {
    const totalDaysInMonth = getDaysInMonth(currentDate);
    const recap = daysInMonth.reduce((acc, day) => {
        const dayKey = format(day, 'yyyy-MM-dd');
        const dayData = data[dayKey];
        if (dayData?.morning) acc.morning++;
        if (dayData?.evening) acc.evening++;
        return acc;
    }, { morning: 0, evening: 0 });

    const isGoalMet = recap.morning === totalDaysInMonth && recap.evening === totalDaysInMonth;

    return (
        <Card className={cn(
            "bg-card/80 backdrop-blur-sm",
            isGoalMet && "bg-green-500/10 border-green-500/20"
        )}>
            <CardHeader>
                <CardTitle className="font-headline tracking-wide text-lg">
                    Récapitulatif du mois
                </CardTitle>
                <CardDescription>
                    {format(currentDate, 'MMMM yyyy', { locale: fr })}
                </CardDescription>
            </CardHeader>
            <CardContent className="flex justify-around">
                <div className="text-center">
                    <div className="flex items-center gap-2 text-muted-foreground">
                        <Sun className="size-5" />
                        <span>Matin</span>
                    </div>
                    <p className="text-3xl font-bold">{recap.morning} <span className="text-base font-normal text-muted-foreground">/ {totalDaysInMonth}</span></p>
                </div>
                <div className="text-center">
                    <div className="flex items-center gap-2 text-muted-foreground">
                        <Moon className="size-5" />
                        <span>Soir</span>
                    </div>
                    <p className="text-3xl font-bold">{recap.evening} <span className="text-base font-normal text-muted-foreground">/ {totalDaysInMonth}</span></p>
                </div>
            </CardContent>
        </Card>
    );
  }

  const navigate = (direction: 'prev' | 'next') => {
    setCurrentDate(addMonths(currentDate, direction === 'prev' ? -1 : 1));
  }

  return (
    <div className="space-y-8">
       <header className="flex flex-col md:flex-row md:items-center md:justify-between">
          <div>
            <h1 className="text-4xl font-bold font-headline tracking-tight flex items-center gap-3">
                {icon} {title}
            </h1>
            <p className="text-muted-foreground mt-2">
               {format(currentDate, 'MMMM yyyy', { locale: fr })}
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
      
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        <div className="lg:col-span-2">
            <CalendarView />
        </div>
        <div className="lg:col-span-1">
            <MonthlyRecap />
        </div>
      </div>
    </div>
  );
}
