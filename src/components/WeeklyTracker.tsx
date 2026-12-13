
"use client";

import { useState, useMemo, useEffect } from 'react';
import { format, startOfWeek, endOfWeek, eachDayOfInterval, isSameDay, addWeeks, parseISO } from 'date-fns';
import { fr } from 'date-fns/locale';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Textarea } from '@/components/ui/textarea';
import { ChevronLeft, ChevronRight } from 'lucide-react';
import { cn } from '@/lib/utils';
import { motion } from 'framer-motion';

type DailyData = { [date: string]: string };
type WeeklyData = {
    todo: string;
    appointments: string;
    wants: string;
};

const getLocalStorageKey = (base: string, weekStart: string) => `weeklyTracker_${base}_${weekStart}`;

export function WeeklyTracker({ title, icon }: { title: string; icon: React.ReactNode; }) {
  const [currentDate, setCurrentDate] = useState(new Date());
  const [dailyData, setDailyData] = useState<DailyData>({});
  const [weeklyData, setWeeklyData] = useState<WeeklyData>({
    todo: '',
    appointments: '',
    wants: ''
  });
  const [hydrated, setHydrated] = useState(false);

  const firstDayOfWeek = useMemo(() => startOfWeek(currentDate, { weekStartsOn: 1 }), [currentDate]);
  const lastDayOfWeek = useMemo(() => endOfWeek(currentDate, { weekStartsOn: 1 }), [currentDate]);
  const weekKey = useMemo(() => format(firstDayOfWeek, 'yyyy-MM-dd'), [firstDayOfWeek]);
  
  const daysInWeek = useMemo(() => eachDayOfInterval({ start: firstDayOfWeek, end: lastDayOfWeek }), [firstDayOfWeek, lastDayOfWeek]);

  useEffect(() => {
    try {
        const savedDaily = localStorage.getItem(getLocalStorageKey('daily', weekKey));
        if (savedDaily) setDailyData(JSON.parse(savedDaily)); else setDailyData({});
        
        const savedWeekly = localStorage.getItem(getLocalStorageKey('weekly', weekKey));
        if (savedWeekly) setWeeklyData(JSON.parse(savedWeekly)); else setWeeklyData({ todo: '', appointments: '', wants: '' });

    } catch (error) {
        console.error("Failed to load from localStorage", error);
    }
    setHydrated(true);
  }, [weekKey]);

  useEffect(() => {
    if(hydrated) {
        try {
            localStorage.setItem(getLocalStorageKey('daily', weekKey), JSON.stringify(dailyData));
            localStorage.setItem(getLocalStorageKey('weekly', weekKey), JSON.stringify(weeklyData));
        } catch (error) {
            console.error("Failed to save to localStorage", error);
        }
    }
  }, [dailyData, weeklyData, weekKey, hydrated]);
  
  const handleDailyDataChange = (day: Date, value: string) => {
    const dayKey = format(day, 'yyyy-MM-dd');
     if (value.trim() === '') {
        const newData = { ...dailyData };
        delete newData[dayKey];
        setDailyData(newData);
    } else {
        setDailyData(prev => ({ ...prev, [dayKey]: value }));
    }
  };

  const handleWeeklyDataChange = (field: keyof WeeklyData, value: string) => {
    setWeeklyData(prev => ({ ...prev, [field]: value }));
  };

  const navigate = (direction: 'prev' | 'next') => {
    setCurrentDate(addWeeks(currentDate, direction === 'prev' ? -1 : 1));
  }

  const DayCell = ({ day }: { day: Date }) => {
    const dayKey = format(day, 'yyyy-MM-dd');
    const value = dailyData[dayKey] || '';

    return (
        <Card className={cn(
            "flex flex-col bg-card/80 backdrop-blur-sm h-[200px]",
             hydrated && isSameDay(day, new Date()) && "border-2 border-primary"
        )}>
            <CardHeader className="pb-2">
                <CardTitle className="font-headline tracking-wide text-sm flex items-center justify-between">
                     <span className="capitalize">{format(day, 'eeee', { locale: fr })}</span>
                     <span>{format(day, 'd', { locale: fr })}</span>
                </CardTitle>
            </CardHeader>
            <CardContent className="flex-grow">
                <Textarea 
                    value={value}
                    onChange={(e) => handleDailyDataChange(day, e.target.value)}
                    className="h-full resize-none text-sm bg-transparent border-0 focus-visible:ring-0 focus-visible:ring-offset-0 p-0"
                    placeholder="Écrivez ici..."
                />
            </CardContent>
        </Card>
    )
  }

  const NoteCard = ({ title, field }: { title: string, field: keyof WeeklyData }) => {
    return (
        <Card className="flex flex-col bg-card/80 backdrop-blur-sm min-h-[200px] h-full">
            <CardHeader>
                <CardTitle className="font-headline tracking-wide text-lg">{title}</CardTitle>
            </CardHeader>
            <CardContent className="flex-grow">
                 <Textarea 
                    value={weeklyData[field]}
                    onChange={(e) => handleWeeklyDataChange(field, e.target.value)}
                    className="h-full resize-none text-sm bg-transparent border-0 focus-visible:ring-0 focus-visible:ring-offset-0 p-0"
                    placeholder="Écrivez ici..."
                />
            </CardContent>
        </Card>
    )
  }


  return (
    <div className="space-y-8">
       <header className="flex flex-col md:flex-row md:items-center md:justify-between">
          <div>
            <h1 className="text-4xl font-bold font-headline tracking-tight flex items-center gap-3">
                {icon} {title}
            </h1>
            <p className="text-muted-foreground mt-2">
               {`${format(firstDayOfWeek, 'd MMMM', { locale: fr })} - ${format(lastDayOfWeek, 'd MMMM yyyy', { locale: fr })}`}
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
      
      <div className="grid grid-cols-1 lg:grid-cols-4 gap-4">
        {/* Days */}
        <div className="lg:col-span-4 grid grid-cols-1 sm:grid-cols-2 md:grid-cols-4 lg:grid-cols-7 gap-4">
            {daysInWeek.map(day => (
              <motion.div 
                key={day.toString()}
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.3 }}
              >
                  <DayCell day={day} />
              </motion.div>
            ))}
        </div>
        
        {/* Appointments and Wants */}
        <div className="lg:col-span-4 grid grid-cols-1 md:grid-cols-2 gap-4">
            <NoteCard title="Rdv" field="appointments" />
            <NoteCard title="Envies" field="wants" />
        </div>
        
        {/* To Do List */}
        <div className="lg:col-span-4 min-h-[300px]">
             <NoteCard title="To Do" field="todo" />
        </div>


      </div>

    </div>
  );
}
