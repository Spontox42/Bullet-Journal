
"use client";

import React, { useState, useMemo, useEffect, useRef } from 'react';
import { format, startOfMonth, endOfMonth, eachDayOfInterval, getDay, isSameDay, addMonths, subMonths, parseISO, areIntervalsOverlapping, startOfDay, startOfWeek, endOfWeek } from 'date-fns';
import { fr, enUS } from 'date-fns/locale';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Textarea } from '@/components/ui/textarea';
import { ChevronLeft, ChevronRight, CalendarDays, AlertTriangle, Clock, StickyNote, Target } from 'lucide-react';
import { cn } from '@/lib/utils';
import { Badge } from '@/components/ui/badge';
import { getExpirationEvents, ExpirationEvent } from '@/lib/events';
import { useLanguage } from '@/components/LanguageProvider';

interface Appointment {
  id: string;
  text: string;
  completed: boolean;
  date?: string;
  time?: string;
  address?: string;
}

const createUTCDate = (year: number, month: number, day: number) => {
  const date = new Date(0);
  date.setUTCFullYear(year, month - 1, day);
  date.setUTCHours(0, 0, 0, 0);
  return date;
};

interface VacationPeriod {
  name: string;
  start: Date;
  end: Date;
  color: string;
}

const schoolHolidays: VacationPeriod[] = [
  { name: 'Toussaint', start: createUTCDate(2024, 10, 19), end: createUTCDate(2024, 11, 3), color: 'bg-green-400/80' },
  { name: 'Noël', start: createUTCDate(2024, 12, 21), end: createUTCDate(2025, 1, 5), color: 'bg-blue-400/80' },
  { name: 'Hiver', start: createUTCDate(2025, 2, 15), end: createUTCDate(2025, 3, 2), color: 'bg-sky-400/80' },
  { name: 'Printemps', start: createUTCDate(2025, 4, 12), end: createUTCDate(2025, 4, 27), color: 'bg-pink-400/80' },
  { name: 'Pont de l\'Ascension', start: createUTCDate(2025, 5, 28), end: createUTCDate(2025, 6, 1), color: 'bg-teal-400/80' },
  { name: 'Vacances d\'été', start: createUTCDate(2025, 7, 5), end: createUTCDate(2025, 8, 31), color: 'bg-yellow-400/80' },
  { name: 'Toussaint', start: createUTCDate(2025, 10, 18), end: createUTCDate(2025, 11, 2), color: 'bg-green-400/80' },
  { name: 'Noël', start: createUTCDate(2025, 12, 20), end: createUTCDate(2026, 1, 4), color: 'bg-blue-400/80' },
  { name: 'Hiver', start: createUTCDate(2026, 2, 21), end: createUTCDate(2026, 3, 8), color: 'bg-sky-400/80' },
  { name: 'Printemps', start: createUTCDate(2026, 4, 25), end: createUTCDate(2026, 5, 10), color: 'bg-pink-400/80' },
  { name: 'Vacances d\'été', start: createUTCDate(2026, 7, 4), end: createUTCDate(2026, 8, 31), color: 'bg-yellow-400/80' },
  { name: 'Toussaint', start: createUTCDate(2026, 10, 17), end: createUTCDate(2026, 11, 1), color: 'bg-green-400/80' },
  { name: 'Noël', start: createUTCDate(2026, 12, 19), end: createUTCDate(2027, 1, 3), color: 'bg-blue-400/80' },
  { name: 'Hiver', start: createUTCDate(2027, 2, 6), end: createUTCDate(2027, 2, 21), color: 'bg-sky-400/80' },
  { name: 'Printemps', start: createUTCDate(2027, 4, 10), end: createUTCDate(2027, 4, 25), color: 'bg-pink-400/80' },
  { name: 'Pont de l\'Ascension', start: createUTCDate(2027, 5, 5), end: createUTCDate(2027, 5, 9), color: 'bg-teal-400/80' },
  { name: 'Vacances d\'été', start: createUTCDate(2027, 7, 6), end: createUTCDate(2027, 8, 31), color: 'bg-yellow-400/80' },
];

const getVacationForDay = (day: Date): VacationPeriod | null => {
  const dayStart = startOfDay(day);
  for (const holiday of schoolHolidays) {
    if (dayStart >= holiday.start && dayStart <= holiday.end) {
      return holiday;
    }
  }
  return null;
};

type DailyNotes = { [date: string]: string };

const getSharedNotesKey = () => 'dailyNotes_v1';
const getAppointmentsStorageKey = () => 'sharedAppointments_v1';


export default function MoisPage() {
  const { t, language } = useLanguage();
  const [currentDate, setCurrentDate] = useState(new Date());
  const [dailyNotes, setDailyNotes] = useState<DailyNotes>({});
  const [appointments, setAppointments] = useState<Appointment[]>([]);
  const [expirationEvents, setExpirationEvents] = useState<ExpirationEvent[]>([]);
  const [editingDay, setEditingDay] = useState<Date | null>(null);
  const [hydrated, setHydrated] = useState(false);

  const locale = language === 'fr' ? fr : enUS;
  
  useEffect(() => {
    try {
      const savedNotes = localStorage.getItem(getSharedNotesKey());
      setDailyNotes(savedNotes ? JSON.parse(savedNotes) : {});
      
      const savedAppointments = localStorage.getItem(getAppointmentsStorageKey());
      setAppointments(savedAppointments ? JSON.parse(savedAppointments) : []);
      
      setExpirationEvents(getExpirationEvents());

    } catch (error) {
      console.error("Failed to load from localStorage", error);
    }
    setHydrated(true);
  }, [currentDate]);

  useEffect(() => {
    if (hydrated) {
      try {
        localStorage.setItem(getSharedNotesKey(), JSON.stringify(dailyNotes));
      } catch (error) {
        console.error("Failed to save to localStorage", error);
      }
    }
  }, [dailyNotes, hydrated]);

  const navigate = (direction: 'prev' | 'next') => {
    setCurrentDate(current => addMonths(current, direction === 'prev' ? -1 : 1));
  }

  const handleNoteChange = (day: Date, value: string) => {
    const dayKey = format(day, 'yyyy-MM-dd');
    const newNotes = { ...dailyNotes };
    if (value.trim() === '') {
      delete newNotes[dayKey];
    } else {
      newNotes[dayKey] = value;
    }
    setDailyNotes(newNotes);
  };
  
  const DayCell = ({ day }: { day: Date }) => {
    const dayKey = format(day, 'yyyy-MM-dd');
    const note = dailyNotes[dayKey] || '';
    const dayAppointments = appointments.filter(apt => apt.date === dayKey);
    
    const isEditing = editingDay ? isSameDay(day, editingDay) : false;
    const textareaRef = useRef<HTMLTextAreaElement>(null);

    useEffect(() => {
        if (isEditing && textareaRef.current) {
            textareaRef.current.focus();
            textareaRef.current.value = note;
        }
    }, [isEditing, note]);

    const handleBlur = (e: React.FocusEvent<HTMLTextAreaElement>) => {
        handleNoteChange(day, e.target.value);
        setEditingDay(null);
    }

    const vacation = getVacationForDay(day);
    const event = expirationEvents.find(e => isSameDay(e.date, day));
    const isToday = isSameDay(day, new Date());
    
    return (
      <div
        onClick={() => !isEditing && setEditingDay(day)}
        className={cn(
          "flex rounded-lg cursor-pointer transition-colors hover:bg-muted/50 border p-2 flex-col items-start text-left relative h-[150px]",
          isToday && 'ring-2 ring-primary ring-offset-2 ring-offset-background',
          vacation && !event ? `${vacation.color} text-white` : '',
          (note || dayAppointments.length > 0) && !event && !vacation ? 'bg-primary/10' : '',
          event && 'bg-destructive/80 text-destructive-foreground'
        )}
      >
        <span className={cn(
            "font-bold mb-1",
             vacation || event ? "text-white" : "text-foreground",
             event && "text-destructive-foreground"
        )}>{format(day, 'd')}</span>
         {isEditing ? (
            <Textarea 
                ref={textareaRef}
                defaultValue={note}
                onBlur={handleBlur}
                onKeyDown={(e) => {
                    if (e.key === 'Enter' && !e.shiftKey) {
                        (e.target as HTMLTextAreaElement).blur();
                    } else if (e.key === 'Escape') {
                       setEditingDay(null);
                    }
                }}
                className="absolute inset-0 w-full h-full p-2 pt-8 text-sm bg-background/80 text-foreground resize-none z-10"
                placeholder={t('pages.monthPage.notePlaceholder')}
            />
        ) : (
          <div className="space-y-1 overflow-auto w-full">
            {note && (
                <p className={cn("text-xs whitespace-pre-wrap break-words", event ? 'text-destructive-foreground' : 'text-foreground')}>
                    {note}
                </p>
            )}
            {dayAppointments.map(apt => (
              <div key={apt.id} className={cn("text-xs p-1 rounded-sm w-full truncate", apt.completed ? 'bg-purple-200 text-purple-600 line-through' : 'bg-purple-500/20 text-purple-800')}>
                {apt.time && <span className="font-bold">{apt.time} - </span>} {apt.text}
              </div>
            ))}
            {event && (
                <div className="flex items-center gap-1 text-xs font-semibold text-destructive-foreground">
                    <AlertTriangle className="size-3" />
                    <span>{event.name}</span>
                </div>
            )}
           </div>
        )}
      </div>
    );
  };

  const MonthView = () => {
    const weekDays = ['Lun', 'Mar', 'Mer', 'Jeu', 'Ven', 'Sam', 'Dim'];
    const firstOfMonth = startOfMonth(currentDate);
    const lastOfMonth = endOfMonth(currentDate);
    const startOfGrid = startOfWeek(firstOfMonth, { weekStartsOn: 1 });
    const endOfGrid = endOfWeek(lastOfMonth, { weekStartsOn: 1 });
    const days = eachDayOfInterval({start: startOfGrid, end: endOfGrid});

    return (
        <Card className="bg-card/80 backdrop-blur-sm">
            <CardContent className="p-4">
                <div className="grid grid-cols-7 gap-1 text-center font-medium text-muted-foreground text-xs sm:text-sm">
                    {weekDays.map(day => <div key={day}>{day}</div>)}
                </div>
                <div className="grid grid-cols-7 gap-2 mt-2">
                    {days.map(day => {
                        if (day.getMonth() !== currentDate.getMonth()) {
                            return <div key={day.toISOString()} />;
                        }
                        return <DayCell key={day.toISOString()} day={day} />;
                    })}
                </div>
            </CardContent>
        </Card>
    )
  }

  const Legend = () => {
    const monthInterval = { start: startOfMonth(currentDate), end: endOfMonth(currentDate) };
    
    const relevantHolidays = useMemo(() => {
        const uniqueNames = new Set<string>();
        return schoolHolidays.filter(holiday => {
            const holidayInterval = { start: holiday.start, end: holiday.end };
            if (areIntervalsOverlapping(holidayInterval, monthInterval) && !uniqueNames.has(holiday.name)) {
                uniqueNames.add(holiday.name);
                return true;
            }
            return false;
        });
    }, [monthInterval]);

    return (
      <div className="flex flex-wrap justify-center items-center gap-x-4 gap-y-2 mb-6">
          {relevantHolidays.map(holiday => (
              <Badge key={holiday.name} className={cn("text-xs text-white pointer-events-none", holiday.color)}>
                  {holiday.name}
              </Badge>
          ))}
          <Badge variant="destructive" className="text-xs pointer-events-none">
              <AlertTriangle className="mr-1.5 size-3"/>
              {t('pages.yearPage.legend.expiration')}
          </Badge>
          <Badge className="text-xs pointer-events-none bg-primary/10 text-primary-foreground hover:bg-primary/10">
              <StickyNote className="mr-1.5 size-3"/>
              Note
          </Badge>
          <Badge className="text-xs pointer-events-none bg-purple-500/20 text-purple-800 hover:bg-purple-500/20">
              <Clock className="mr-1.5 size-3"/>
              Rendez-vous
          </Badge>
           <Badge className="text-xs pointer-events-none bg-green-500/20 text-green-800 hover:bg-green-500/20">
              <Target className="mr-1.5 size-3"/>
              Objectif
          </Badge>
      </div>
    );
  }
  
    if (!hydrated) {
        return (
            <div className="space-y-8 animate-pulse">
                <header className="flex flex-col md:flex-row md:items-center md:justify-between">
                    <div className="space-y-2">
                        <div className="h-10 bg-muted rounded-md w-64"></div>
                        <div className="h-6 bg-muted rounded-md w-48"></div>
                    </div>
                    <div className="flex gap-2 mt-4 md:mt-0">
                        <div className="h-10 w-10 bg-muted rounded-md"></div>
                        <div className="h-10 w-10 bg-muted rounded-md"></div>
                    </div>
                </header>
                <div className="h-8 bg-muted rounded-md w-full mb-6"></div>
                <div className="h-96 bg-muted rounded-lg"></div>
            </div>
        );
    }
  
  return (
    <div className="space-y-8">
       <header className="flex flex-col md:flex-row md:items-center md:justify-between">
          <div>
            <h1 className="text-4xl font-bold font-headline tracking-tight flex items-center gap-3">
                <CalendarDays className="text-primary" /> {t('pages.monthPage.title')}
            </h1>
            <p className="text-muted-foreground mt-2 capitalize">
                {format(currentDate, 'MMMM yyyy', { locale })}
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
      
      <Legend />
      
      <MonthView />
    </div>
  );
}
