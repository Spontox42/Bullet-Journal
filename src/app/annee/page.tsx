"use client";

import React, { useState, useMemo, useEffect, useRef } from 'react';
import { Calendar as CalendarIcon, ChevronLeft, ChevronRight, AlertTriangle, FolderKanban, StickyNote, Clock, Target, Plus, Trash2, MapPin } from 'lucide-react';
import { eachMonthOfInterval, startOfYear, endOfYear, format, getYear, addYears, subYears, eachDayOfInterval, startOfMonth, endOfMonth, getDay, isSameDay, startOfDay, parseISO, areIntervalsOverlapping, isWithinInterval } from 'date-fns';
import { fr, enUS } from 'date-fns/locale';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { cn } from '@/lib/utils';
import { getExpirationEvents, ExpirationEvent } from '@/lib/events';
import { Tooltip, TooltipContent, TooltipTrigger, TooltipProvider } from '@/components/ui/tooltip';
import { useLanguage } from '@/components/LanguageProvider';
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { ScrollArea } from '@/components/ui/scroll-area';
import { Checkbox } from '@/components/ui/checkbox';

const createUTCDate = (year: number, month: number, day: number) => {
  const date = new Date(0);
  date.setUTCFullYear(year, month - 1, day);
  date.setUTCHours(0, 0, 0, 0);
  return date;
};

// Data types from other pages
interface Appointment { id: string; text: string; completed: boolean; date?: string; time?: string; address?: string; }
interface Objective { id: string; text: string; completed: boolean; startDate?: string; endDate?: string; completionDate?: string; }
interface Task { id: string; text: string; completed: boolean; date?: string; }
type DailyNotes = { [date: string]: string };

interface DayEventData {
    note?: string;
    appointments: Appointment[];
    objectives: Objective[];
    tasks: Task[];
}

interface VacationPeriod {
  name: string;
  start: Date;
  end: Date;
  color: string;
}

const schoolHolidays: VacationPeriod[] = [
  // Année 2023-2024
  { name: 'Hiver', start: createUTCDate(2024, 2, 10), end: createUTCDate(2024, 2, 26), color: 'bg-sky-400/80' },
  { name: 'Printemps', start: createUTCDate(2024, 4, 6), end: createUTCDate(2024, 4, 22), color: 'bg-pink-400/80' },
  { name: 'Pont de l\'Ascension', start: createUTCDate(2024, 5, 8), end: createUTCDate(2024, 5, 13), color: 'bg-teal-400/80' },
  { name: 'Vacances d\'été', start: createUTCDate(2024, 7, 6), end: createUTCDate(2024, 9, 1), color: 'bg-yellow-400/80' },

  // Année 2024-2025
  { name: 'Toussaint', start: createUTCDate(2024, 10, 19), end: createUTCDate(2024, 11, 3), color: 'bg-green-400/80' },
  { name: 'Noël', start: createUTCDate(2024, 12, 21), end: createUTCDate(2025, 1, 5), color: 'bg-blue-400/80' },
  { name: 'Hiver', start: createUTCDate(2025, 2, 15), end: createUTCDate(2025, 3, 2), color: 'bg-sky-400/80' },
  { name: 'Printemps', start: createUTCDate(2025, 4, 12), end: createUTCDate(2025, 4, 27), color: 'bg-pink-400/80' },
  { name: 'Pont de l\'Ascension', start: createUTCDate(2025, 5, 28), end: createUTCDate(2025, 6, 1), color: 'bg-teal-400/80' },
  { name: 'Vacances d\'été', start: createUTCDate(2025, 7, 5), end: createUTCDate(2025, 8, 31), color: 'bg-yellow-400/80' },

  // Année 2025-2026
  { name: 'Toussaint', start: createUTCDate(2025, 10, 18), end: createUTCDate(2025, 11, 2), color: 'bg-green-400/80' },
  { name: 'Noël', start: createUTCDate(2025, 12, 20), end: createUTCDate(2026, 1, 4), color: 'bg-blue-400/80' },
  { name: 'Hiver', start: createUTCDate(2026, 2, 21), end: createUTCDate(2026, 3, 8), color: 'bg-sky-400/80' },
  { name: 'Printemps', start: createUTCDate(2026, 4, 25), end: createUTCDate(2026, 5, 10), color: 'bg-pink-400/80' },
  { name: 'Vacances d\'été', start: createUTCDate(2026, 7, 4), end: createUTCDate(2026, 8, 31), color: 'bg-yellow-400/80' },

  // Année 2026-2027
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

const getMainObjectivesStorageKey = () => `global_objectives_v1`;

const MiniMonth = ({ monthDate, today, expirationEvents, locale, events, onDayClick }: { monthDate: Date, today: Date, expirationEvents: ExpirationEvent[], locale: Locale, events: Record<string, DayEventData>, onDayClick: (day: Date) => void }) => {
  const { t } = useLanguage();
  const firstDay = startOfMonth(monthDate);
  const lastDay = endOfMonth(monthDate);
  const days = eachDayOfInterval({ start: firstDay, end: lastDay });
  const startingDayIndex = getDay(firstDay) === 0 ? 6 : getDay(firstDay) - 1;
  const weekDays = [t('pages.mealPlanner.days.monday').substring(0,1), t('pages.mealPlanner.days.tuesday').substring(0,1), t('pages.mealPlanner.days.wednesday').substring(0,1), t('pages.mealPlanner.days.thursday').substring(0,1), t('pages.mealPlanner.days.friday').substring(0,1), t('pages.mealPlanner.days.saturday').substring(0,1), t('pages.mealPlanner.days.sunday').substring(0,1)]

  return (
    <Card className="bg-card/60 backdrop-blur-sm">
      <CardContent className="p-3">
        <h3 className="text-center font-headline tracking-wide capitalize mb-2">
          {format(monthDate, 'MMMM', { locale })}
        </h3>
        <div className="grid grid-cols-7 text-center text-xs text-muted-foreground">
          {weekDays.map((d, i) => <div key={`${d}-${i}`}>{d}</div>)}
        </div>
        <div className="grid grid-cols-7 mt-1">
          {Array.from({ length: startingDayIndex }).map((_, i) => <div key={`empty-${i}`} />)}
          {days.map(day => {
            const dayKey = format(day, 'yyyy-MM-dd');
            const vacation = getVacationForDay(day);
            const isToday = isSameDay(day, today);
            const expirationEvent = expirationEvents.find(e => isSameDay(e.date, day));
            const userEvents = events[dayKey];
            const hasObjectives = userEvents?.objectives && userEvents.objectives.length > 0;
            const hasAppointments = userEvents?.appointments && userEvents.appointments.length > 0;
            const hasOtherEvents = userEvents && (!!userEvents.note || userEvents.tasks.length > 0);

            const dayContent = (
                <div
                    className={cn(
                        "aspect-square flex items-center justify-center text-xs rounded-sm relative cursor-pointer",
                        vacation && !expirationEvent ? `${vacation.color} text-white` : '',
                        expirationEvent && 'bg-destructive/80 text-destructive-foreground',
                        isToday && 'ring-2 ring-primary ring-offset-2 ring-offset-background',
                        hasAppointments && 'border-2 border-purple-500',
                        hasObjectives && 'border-2 border-green-500',
                        hasOtherEvents && 'border-2 border-yellow-500'
                    )}
                >
                    {expirationEvent && <AlertTriangle className="size-3 absolute top-0.5 right-0.5" />}
                    {format(day, 'd')}
              </div>
            );
            return (
              <div key={day.toISOString()} onClick={() => onDayClick(day)}>
                {expirationEvent ? (
                    <Tooltip>
                        <TooltipTrigger asChild>{dayContent}</TooltipTrigger>
                        <TooltipContent>
                            <p>{t('pages.yearPage.tooltip.expiration', { name: expirationEvent.name })}</p>
                        </TooltipContent>
                    </Tooltip>
                ) : (
                  dayContent
                )}
              </div>
            );
          })}
        </div>
      </CardContent>
    </Card>
  );
};

export default function AnneePage() {
  const { t, language } = useLanguage();
  const [currentDate, setCurrentDate] = useState(new Date());
  const [expirationEvents, setExpirationEvents] = useState<ExpirationEvent[]>([]);
  const [allEvents, setAllEvents] = useState<Record<string, DayEventData>>({});
  const [selectedDay, setSelectedDay] = useState<Date | null>(null);
  const [isEventDialogOpen, setIsEventDialogOpen] = useState(false);
  const [hydrated, setHydrated] = useState(false);
  
  const locale = language === 'fr' ? fr : enUS;

  useEffect(() => {
    try {
      setExpirationEvents(getExpirationEvents());

      const yearStr = getYear(currentDate).toString();
      
      const notes: DailyNotes = JSON.parse(localStorage.getItem('dailyNotes_v1') || '{}');
      const appointments: Appointment[] = JSON.parse(localStorage.getItem('sharedAppointments_v1') || '[]');
      
      const globalObjectives: Objective[] = JSON.parse(localStorage.getItem(getMainObjectivesStorageKey()) || '[]');
      
      const tasks: Task[] = [];

      for (let i = 0; i < localStorage.length; i++) {
        const key = localStorage.key(i);
        if (key) {
          if ((key.startsWith('weeklyView_v2_weekly_') || key.startsWith('global_tasks')) && key.includes(yearStr)) {
            try {
              const data = JSON.parse(localStorage.getItem(key) || '[]');
              const items = data.tasks || data;
              if (Array.isArray(items)) {
                tasks.push(...items);
              }
            } catch (keyError) {
              console.error(`Failed to parse localStorage key "${key}"`, keyError);
            }
          }
        }
      }

      const eventsMap: Record<string, DayEventData> = {};
      const yearDays = eachDayOfInterval({ start: startOfYear(currentDate), end: endOfYear(currentDate) });

      yearDays.forEach(day => {
        const dayKey = format(day, 'yyyy-MM-dd');
        const dayStart = startOfDay(day);

        const dayNote = notes[dayKey];
        const dayAppointments = appointments.filter(a => a.date === dayKey);
        const dayTasks = tasks.filter(t => t.date === dayKey);
        const dayObjectives = globalObjectives.filter(o => {
          if (!o.startDate) return false;
          try {
            const parsedStart = parseISO(o.startDate);
            if (isNaN(parsedStart.getTime())) {
              console.error(`Invalid objective startDate "${o.startDate}" for objective "${o.id}"`);
              return false;
            }
            const objStart = startOfDay(parsedStart);
            if (o.endDate) {
              const parsedEnd = parseISO(o.endDate);
              if (isNaN(parsedEnd.getTime())) {
                console.error(`Invalid objective endDate "${o.endDate}" for objective "${o.id}"`);
                return isSameDay(dayStart, objStart);
              }
              const objEnd = startOfDay(parsedEnd);
              return isWithinInterval(dayStart, { start: objStart, end: objEnd });
            }
            return isSameDay(dayStart, objStart);
          } catch (dateError) {
            console.error(`Failed to evaluate objective dates for objective "${o.id}"`, dateError);
            return false;
          }
        });

        if (dayNote || dayAppointments.length > 0 || dayTasks.length > 0 || dayObjectives.length > 0) {
          eventsMap[dayKey] = {
            note: dayNote,
            appointments: dayAppointments,
            tasks: dayTasks,
            objectives: dayObjectives,
          };
        }
      });

      setAllEvents(eventsMap);

    } catch (error) {
        console.error('Failed to load events from local storage', error);
    }
    setHydrated(true);
  }, [currentDate]);

  const currentYear = getYear(currentDate);

  const months = useMemo(() => {
    const year = getYear(currentDate);
    return eachMonthOfInterval({
      start: startOfYear(new Date(year, 0, 1)),
      end: endOfYear(new Date(year, 11, 31))
    });
  }, [currentDate]);

  const navigateYear = (direction: 'prev' | 'next') => {
    setCurrentDate(current => direction === 'prev' ? subYears(current, 1) : addYears(current, 1));
  };
  
  const handleDayClick = (day: Date) => {
    const dayKey = format(day, 'yyyy-MM-dd');
    if (allEvents[dayKey]) {
      setSelectedDay(day);
      setIsEventDialogOpen(true);
    }
  };

  const selectedDayEvents = selectedDay ? allEvents[format(selectedDay, 'yyyy-MM-dd')] : null;

  const Legend = () => {
    const uniqueHolidays = Array.from(new Set(schoolHolidays.map(h => h.name)))
      .map(name => schoolHolidays.find(h => h.name === name)!);

    return (
      <div className="flex flex-wrap justify-center items-center gap-x-4 gap-y-2 mb-8">
          {uniqueHolidays.map(holiday => (
              <Badge key={holiday.name} className={cn("text-xs text-white pointer-events-none", holiday.color)}>
                  {holiday.name}
              </Badge>
          ))}
          <Badge variant="destructive" className="text-xs pointer-events-none">
              <AlertTriangle className="mr-1.5 size-3"/>
              {t('pages.yearPage.legend.expiration')}
          </Badge>
          <div className="flex items-center gap-1 text-xs text-muted-foreground"><div className="size-3 rounded-sm border-2 border-green-500" /> Objectifs</div>
          <div className="flex items-center gap-1 text-xs text-muted-foreground"><div className="size-3 rounded-sm border-2 border-purple-500" /> Rendez-vous</div>
          <div className="flex items-center gap-1 text-xs text-muted-foreground"><div className="size-3 rounded-sm border-2 border-yellow-500" /> Notes/Tâches</div>
      </div>
    );
  }

  if (!hydrated) {
    return (
        <div className="space-y-8 animate-pulse">
             <header className="flex items-center justify-between">
                <div className="h-10 bg-muted rounded-md w-1/3"></div>
                <div className="flex items-center gap-4">
                    <div className="h-10 w-10 bg-muted rounded-md"></div>
                    <div className="h-8 bg-muted rounded-md w-24"></div>
                    <div className="h-10 w-10 bg-muted rounded-md"></div>
                </div>
            </header>
            <div className="h-8 bg-muted rounded-md w-full mb-8"></div>
            <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-6">
                {Array.from({ length: 12 }).map((_, i) => (
                    <div key={i} className="h-48 bg-muted rounded-lg"></div>
                ))}
            </div>
        </div>
    );
  }

  return (
    <div className="space-y-8">
      <header className="flex items-center justify-between">
        <h1 className="text-4xl font-bold font-headline tracking-tight flex items-center gap-3">
          <CalendarIcon className="text-primary size-9" /> {t('pages.yearPage.title')}
        </h1>
        <div className="flex items-center gap-4">
          <Button variant="outline" size="icon" onClick={() => navigateYear('prev')}>
            <ChevronLeft className="size-4" />
          </Button>
          <span className="text-2xl font-headline tracking-wide">{currentYear}</span>
          <Button variant="outline" size="icon" onClick={() => navigateYear('next')}>
            <ChevronRight className="size-4" />
          </Button>
        </div>
      </header>
      
      <TooltipProvider>
        <Legend />

        <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-6">
            {months.map(month => (
              <MiniMonth 
                key={format(month, 'yyyy-MM')} 
                monthDate={month} 
                today={startOfDay(new Date())} 
                expirationEvents={expirationEvents} 
                locale={locale}
                events={allEvents}
                onDayClick={handleDayClick}
              />
            ))}
        </div>
      </TooltipProvider>

      <Dialog open={isEventDialogOpen} onOpenChange={setIsEventDialogOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Événements du {selectedDay && format(selectedDay, 'd MMMM yyyy', { locale })}</DialogTitle>
          </DialogHeader>
          <ScrollArea className="max-h-[60vh]">
            <div className="space-y-4 pr-4 py-2">
              {selectedDayEvents?.note && (
                <div>
                  <h3 className="font-semibold flex items-center gap-2 mb-2"><StickyNote className="size-4 text-primary" />Note</h3>
                  <p className="text-sm bg-muted/50 p-2 rounded-md whitespace-pre-wrap">{selectedDayEvents.note}</p>
                </div>
              )}
              {selectedDayEvents?.objectives && selectedDayEvents.objectives.length > 0 && (
                <div>
                  <h3 className="font-semibold flex items-center gap-2 mb-2"><Target className="size-4 text-primary" />Objectifs</h3>
                  <ul className="space-y-1">
                    {selectedDayEvents.objectives.map(obj => (
                      <li key={obj.id} className={cn("text-sm p-2 rounded-md", obj.completed ? 'bg-green-500/10' : 'bg-muted/50')}>{obj.text}</li>
                    ))}
                  </ul>
                </div>
              )}
              {selectedDayEvents?.appointments && selectedDayEvents.appointments.length > 0 && (
                <div>
                  <h3 className="font-semibold flex items-center gap-2 mb-2"><Clock className="size-4 text-primary" />Rendez-vous</h3>
                  <ul className="space-y-1">
                    {selectedDayEvents.appointments.map(apt => (
                       <li key={apt.id} className={cn("text-sm p-2 rounded-md flex items-center gap-2", apt.completed ? 'bg-purple-500/10 line-through text-muted-foreground' : 'bg-muted/50')}>
                           <Checkbox id={`dialog-apt-${apt.id}`} checked={apt.completed} disabled/>
                           <label htmlFor={`dialog-apt-${apt.id}`}>{apt.time && <span className="font-bold">{apt.time} - </span>}{apt.text}</label>
                       </li>
                    ))}
                  </ul>
                </div>
              )}
              {selectedDayEvents?.tasks && selectedDayEvents.tasks.length > 0 && (
                <div>
                  <h3 className="font-semibold flex items-center gap-2 mb-2"><FolderKanban className="size-4 text-primary" />Tâches</h3>
                   <ul className="space-y-1">
                    {selectedDayEvents.tasks.map(task => (
                       <li key={task.id} className={cn("text-sm p-2 rounded-md flex items-center gap-2", task.completed ? 'bg-yellow-500/10 line-through text-muted-foreground' : 'bg-muted/50')}>
                           <Checkbox id={`dialog-task-${task.id}`} checked={task.completed} disabled />
                           <label htmlFor={`dialog-task-${task.id}`}>{task.text}</label>
                       </li>
                    ))}
                  </ul>
                </div>
              )}
            </div>
          </ScrollArea>
        </DialogContent>
      </Dialog>

    </div>
  );
}
