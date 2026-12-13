
"use client";

import React, { useState, useMemo, useEffect } from 'react';
import { format, startOfWeek, endOfWeek, eachDayOfInterval, isSameDay, addWeeks, subWeeks, parseISO, startOfMonth, eachMonthOfInterval, endOfMonth, getDay, isWithinInterval } from 'date-fns';
import { fr, enUS } from 'date-fns/locale';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Textarea } from '@/components/ui/textarea';
import { Input } from '@/components/ui/input';
import { Checkbox } from '@/components/ui/checkbox';
import { ChevronLeft, ChevronRight, CalendarRange, Plus, Trash2, AlertTriangle, Calendar as CalendarIcon, Clock, MapPin } from 'lucide-react';
import { cn } from '@/lib/utils';
import { AnimatePresence, motion } from 'framer-motion';
import { getExpirationEvents, ExpirationEvent } from '@/lib/events';
import { useLanguage } from '@/components/LanguageProvider';
import { Popover, PopoverContent, PopoverTrigger } from '@/components/ui/popover';
import { Calendar } from '@/components/ui/calendar';

type DailyData = { [date: string]: string };

interface Task {
  id: string;
  text: string;
  completed: boolean;
  date?: string;
}

interface Appointment {
  id: string;
  text: string;
  completed: boolean;
  date?: string;
  time?: string;
  address?: string;
}

type WeeklyData = {
    tasks: Task[];
};

const getLocalStorageKey = (base: string, weekStart: string) => `weeklyView_v2_${base}_${weekStart}`;
const getSharedNotesKey = () => 'dailyNotes_v1';
const getAppointmentsStorageKey = () => 'sharedAppointments_v1';


export default function SemainesPage() {
  const { t, language } = useLanguage();
  const [currentDate, setCurrentDate] = useState(new Date());
  const [dailyData, setDailyData] = useState<DailyData>({});
  const [weeklyData, setWeeklyData] = useState<WeeklyData>({
    tasks: [],
  });
  const [appointments, setAppointments] = useState<Appointment[]>([]);
  const [expirationEvents, setExpirationEvents] = useState<ExpirationEvent[]>([]);
  const [newTaskText, setNewTaskText] = useState('');
  const [newTaskDate, setNewTaskDate] = useState<Date | undefined>(undefined);
  const [newAppointmentText, setNewAppointmentText] = useState('');
  const [newAppointmentDate, setNewAppointmentDate] = useState<Date | undefined>(undefined);
  const [newAppointmentTime, setNewAppointmentTime] = useState('');
  const [newAppointmentAddress, setNewAppointmentAddress] = useState('');
  const [hydrated, setHydrated] = useState(false);

  const locale = language === 'fr' ? fr : enUS;
  const firstDayOfWeek = useMemo(() => startOfWeek(currentDate, { weekStartsOn: 1 }), [currentDate]);
  const lastDayOfWeek = useMemo(() => endOfWeek(currentDate, { weekStartsOn: 1 }), [currentDate]);
  const weekKey = useMemo(() => format(firstDayOfWeek, 'yyyy-MM-dd'), [firstDayOfWeek]);
  
  const daysInWeek = useMemo(() => eachDayOfInterval({ start: firstDayOfWeek, end: lastDayOfWeek }), [firstDayOfWeek, lastDayOfWeek]);

  useEffect(() => {
    try {
        const savedDaily = localStorage.getItem(getSharedNotesKey());
        setDailyData(savedDaily ? JSON.parse(savedDaily) : {});
        
        const savedWeekly = localStorage.getItem(getLocalStorageKey('weekly', weekKey));
        if (savedWeekly) {
            const parsed = JSON.parse(savedWeekly);
            setWeeklyData({
                tasks: Array.isArray(parsed.tasks) ? parsed.tasks : [],
            });
        } else {
            setWeeklyData({ tasks: [] });
        }
        
        const savedAppointments = localStorage.getItem(getAppointmentsStorageKey());
        setAppointments(savedAppointments ? JSON.parse(savedAppointments) : []);
        
        const allEvents = getExpirationEvents();
        setExpirationEvents(allEvents);

    } catch (error) {
        console.error("Failed to load from localStorage", error);
    }
    setHydrated(true);
  }, [weekKey]);

  useEffect(() => {
    if(hydrated) {
        try {
            localStorage.setItem(getSharedNotesKey(), JSON.stringify(dailyData));
            localStorage.setItem(getLocalStorageKey('weekly', weekKey), JSON.stringify(weeklyData));
            localStorage.setItem(getAppointmentsStorageKey(), JSON.stringify(appointments));
        } catch (error) {
             console.error("Failed to save to localStorage", error);
        }
    }
  }, [dailyData, weeklyData, appointments, weekKey, hydrated]);
  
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

  const navigate = (direction: 'prev' | 'next') => {
    setCurrentDate(addWeeks(currentDate, direction === 'prev' ? -1 : 1));
  }

  const handleAddTask = () => {
    if (newTaskText.trim() === '') return;
    const newTask: Task = { id: Date.now().toString(), text: newTaskText.trim(), completed: false, date: newTaskDate ? format(newTaskDate, 'yyyy-MM-dd') : undefined };
    setWeeklyData(prev => ({ ...prev, tasks: [...prev.tasks, newTask]}));
    setNewTaskText('');
    setNewTaskDate(undefined);
  }

  const handleToggleTask = (id: string) => {
    setWeeklyData(prev => ({
      ...prev,
      tasks: prev.tasks.map(task => task.id === id ? { ...task, completed: !task.completed } : task)
    }));
  }

  const handleRemoveTask = (id: string) => {
    setWeeklyData(prev => ({ ...prev, tasks: prev.tasks.filter(task => task.id !== id) }));
  }

  const handleAddAppointment = () => {
        if (newAppointmentText.trim() === '') return;
        const newAppointment: Appointment = { 
            id: Date.now().toString(), 
            text: newAppointmentText.trim(), 
            completed: false, 
            date: newAppointmentDate ? format(newAppointmentDate, 'yyyy-MM-dd') : undefined,
            time: newAppointmentTime || undefined,
            address: newAppointmentAddress.trim() || undefined
        };
        setAppointments(prev => [...prev, newAppointment]);
        setNewAppointmentText('');
        setNewAppointmentDate(undefined);
        setNewAppointmentTime('');
        setNewAppointmentAddress('');
  }

  const handleToggleAppointment = (id: string) => {
    setAppointments(prev => prev.map(apt => apt.id === id ? { ...apt, completed: !apt.completed } : apt));
  }

  const handleRemoveAppointment = (id: string) => {
      setAppointments(prev => prev.filter(apt => apt.id !== id) );
  }

   const MiniCalendar = () => {
        const month = startOfMonth(currentDate);
        const days = eachDayOfInterval({ start: startOfWeek(month, { weekStartsOn: 1 }), end: endOfWeek(endOfMonth(month), { weekStartsOn: 1 }) });

        return (
            <div className="w-full max-w-xs">
                <div className="text-center font-handwriting text-2xl capitalize mb-2">{format(currentDate, 'MMMM', { locale })}</div>
                <div className="grid grid-cols-7 text-center text-xs text-muted-foreground">
                    {['L', 'M', 'M', 'J', 'V', 'S', 'D'].map((d, i) => <div key={i}>{d}</div>)}
                </div>
                <div className="grid grid-cols-7 mt-1 text-sm">
                    {days.map(day => (
                        <div key={day.toISOString()} className={cn(
                            "flex items-center justify-center aspect-square rounded-full",
                            isSameDay(day, new Date()) && "bg-primary text-primary-foreground",
                            day.getMonth() !== currentDate.getMonth() && "text-muted-foreground",
                            isWithinInterval(day, {start: firstDayOfWeek, end: lastDayOfWeek}) && !isSameDay(day, new Date()) && "bg-primary/20"
                        )}>
                            {format(day, 'd')}
                        </div>
                    ))}
                </div>
            </div>
        );
    };

  const DayCell = ({ day }: { day: Date }) => {
    const dayKey = format(day, 'yyyy-MM-dd');
    const note = dailyData[dayKey] || '';
    const [localValue, setLocalValue] = useState(note);
    const dayEvents = expirationEvents.filter(e => isSameDay(e.date, day));
    const dayTasks = weeklyData.tasks.filter(task => task.date === dayKey);
    const dayAppointments = appointments.filter(apt => apt.date === dayKey);

    useEffect(() => {
        setLocalValue(note);
    }, [note]);

    return (
        <div className={cn(
            "relative bg-card/80 backdrop-blur-sm rounded-lg border p-4 pt-10 flex flex-col h-full min-h-[250px]",
             hydrated && isSameDay(day, new Date()) && "border-primary"
        )}>
            <h3 className="absolute top-2 left-4 font-handwriting text-2xl capitalize">{format(day, 'eeee', { locale })}</h3>
            <span className="absolute bottom-2 right-4 text-xl font-headline text-muted-foreground/50">{format(day, 'd', { locale })}</span>
            
             {dayAppointments.length > 0 && (
                <div className="absolute top-2 right-2 text-xs bg-purple-500 text-white p-1 rounded font-bold">
                    [Attention RDV]
                </div>
            )}

            <div className="flex-grow flex flex-col space-y-1 overflow-auto pr-2">
                 <Textarea 
                    value={localValue}
                    onChange={(e) => setLocalValue(e.target.value)}
                    onBlur={() => handleDailyDataChange(day, localValue)}
                    className={cn(
                        "flex-grow resize-none text-sm bg-transparent border-0 focus-visible:ring-0 focus-visible:ring-offset-0 p-1 leading-6",
                        "bg-gradient-to-t from-transparent to-transparent bg-repeat-y bg-[length:100%_1.5rem]",
                        "text-foreground"
                    )}
                    placeholder=""
                    style={{
                        backgroundImage: `linear-gradient(to bottom, hsl(var(--border) / 0.5) 1px, transparent 1px)`,
                        backgroundColor: 'transparent'
                    }}
                />
                 <div className="space-y-1">
                    {dayAppointments.map(apt => (
                        <div key={apt.id} className="flex items-start gap-1.5 p-1.5 rounded-md bg-purple-500/20 text-purple-900 dark:text-purple-200 text-sm">
                           <Checkbox 
                                id={`apt-day-${apt.id}`}
                                checked={apt.completed} 
                                onCheckedChange={() => handleToggleAppointment(apt.id)} 
                                className="mt-0.5 border-purple-500/50 data-[state=checked]:bg-purple-500 data-[state=checked]:text-white"
                            />
                           <label htmlFor={`apt-day-${apt.id}`} className={cn(apt.completed && "line-through", "break-words")}>
                                {apt.time && <span className="font-bold">{apt.time} - </span>}
                                {apt.text}
                                {apt.address && <span className="text-muted-foreground italic ml-1">({apt.address})</span>}
                           </label>
                       </div>
                    ))}
                    {dayTasks.map(task => (
                        <div key={task.id} className="flex items-center gap-1.5 p-1 rounded-sm bg-yellow-500/10 text-yellow-800 dark:text-yellow-200 text-xs">
                           <Checkbox 
                                id={`task-day-${task.id}`}
                                checked={task.completed} 
                                onCheckedChange={() => handleToggleTask(task.id)} 
                                className="border-yellow-500/50 data-[state=checked]:bg-yellow-500 data-[state=checked]:text-white"
                            />
                           <label htmlFor={`task-day-${task.id}`} className={cn("break-words", task.completed && "line-through")}>{task.text}</label>
                       </div>
                    ))}
                </div>
                {dayEvents.length > 0 && (
                  <div className="mt-auto pt-1 space-y-1">
                    {dayEvents.map(event => (
                      <div key={event.name} className="flex items-center gap-1.5 p-1 rounded-sm bg-destructive/20 text-destructive text-xs">
                          <AlertTriangle className="size-3 shrink-0" />
                          <span className="break-words">{event.name}</span>
                      </div>
                    ))}
                  </div>
                )}
            </div>
        </div>
    )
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
            <div className="grid grid-cols-1 lg:grid-cols-4 gap-4">
                <div className="lg:col-span-1 hidden lg:block space-y-4">
                  <div className="h-64 bg-muted rounded-lg"></div>
                  <div className="h-48 bg-muted rounded-lg"></div>
                </div>
                <div className="lg:col-span-3 grid grid-cols-1 md:grid-cols-2 gap-4">
                    {Array.from({ length: 4 }).map((_, i) => (
                        <div key={i} className="h-48 bg-muted rounded-lg"></div>
                    ))}
                </div>
                 <div className="lg:col-span-4 grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                    {Array.from({ length: 3 }).map((_, i) => (
                        <div key={i} className="h-48 bg-muted rounded-lg"></div>
                    ))}
                 </div>
            </div>
             <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
                <div className="h-64 bg-muted rounded-lg"></div>
             </div>
        </div>
    );
  }
  
  const weeklyAppointments = appointments.filter(apt => {
    const aptDate = parseISO(apt.date || '2000-01-01');
    return apt.date && aptDate >= firstDayOfWeek && aptDate <= lastDayOfWeek;
  })
  
  const undatedTasks = weeklyData.tasks.filter(task => !task.date);


  return (
    <div className="space-y-8">
       <header className="flex flex-col md:flex-row md:items-center md:justify-between">
          <div>
            <h1 className="text-4xl font-bold font-headline tracking-tight flex items-center gap-3">
                <CalendarRange className="text-primary" /> {t('pages.weeksPage.title')}
            </h1>
            <p className="text-muted-foreground mt-2">
               {t('pages.weeksPage.description', { start: format(firstDayOfWeek, 'd MMMM', { locale }), end: format(lastDayOfWeek, 'd MMMM yyyy', { locale }) })}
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
        <div className="lg:col-span-1 hidden lg:flex flex-col items-center gap-4 sticky top-4">
          <MiniCalendar />
        </div>
        <div className="lg:col-span-3 grid grid-cols-1 md:grid-cols-2 gap-4">
          {daysInWeek.slice(0, 4).map((day) => (
            <motion.div key={day.toString()} initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.3 }}>
                <DayCell day={day} />
            </motion.div>
          ))}
        </div>
      </div>
       <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
        {daysInWeek.slice(4).map((day) => (
            <motion.div key={day.toString()} initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.3, delay: 0.2 }}>
                <DayCell day={day} />
            </motion.div>
          ))}
       </div>
      
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <Card className="bg-purple-500/10 border-purple-500/20">
            <CardHeader>
                <CardTitle className="font-headline tracking-wide text-lg">{t('pages.weeksPage.appointmentsTitle')}</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
                <div className="space-y-2">
                    <AnimatePresence>
                        {weeklyAppointments.map(apt => (
                            <motion.div 
                                key={apt.id}
                                layout
                                initial={{ opacity: 0, y: -10 }}
                                animate={{ opacity: 1, y: 0 }}
                                exit={{ opacity: 0, x: -20 }}
                                className="flex items-center gap-2 group"
                            >
                                <Checkbox id={`apt-${apt.id}`} checked={apt.completed} onCheckedChange={() => handleToggleAppointment(apt.id)} />
                                <label htmlFor={`apt-${apt.id}`} className={cn("flex-1 text-sm", apt.completed && "line-through text-muted-foreground")}>
                                     {apt.date && (
                                        <span className="text-purple-600 font-medium">
                                            ({format(parseISO(apt.date), 'eee d', { locale })})
                                        </span>
                                    )}
                                    {apt.time && <span className="ml-2 font-bold">{apt.time}</span>}
                                    <span className="ml-2">{apt.text}</span>
                                    {apt.address && <span className="text-muted-foreground italic ml-2">({apt.address})</span>}
                                </label>
                                <Button variant="ghost" size="icon" onClick={() => handleRemoveAppointment(apt.id)} className="opacity-0 group-hover:opacity-100 size-7">
                                    <Trash2 className="size-4 text-destructive" />
                                </Button>
                            </motion.div>
                        ))}
                    </AnimatePresence>
                </div>
                <div className="flex flex-wrap gap-2 items-center pt-2" onKeyDown={(e) => e.key === 'Enter' && handleAddAppointment()}>
                    <Input 
                        placeholder={t('pages.weeksPage.newAppointmentPlaceholder')}
                        value={newAppointmentText}
                        onChange={(e) => setNewAppointmentText(e.target.value)}
                        className="flex-grow min-w-[150px]"
                    />
                    <Popover>
                      <PopoverTrigger asChild>
                        <Button variant="outline" className={cn("w-auto justify-start text-left font-normal", !newAppointmentDate && "text-muted-foreground")}>
                            <CalendarIcon className="mr-2 h-4 w-4" />
                            {newAppointmentDate ? format(newAppointmentDate, 'PPP', {locale}) : <span>Date</span>}
                        </Button>
                      </PopoverTrigger>
                      <PopoverContent className="w-auto p-0">
                          <Calendar mode="single" selected={newAppointmentDate} onSelect={setNewAppointmentDate} initialFocus />
                      </PopoverContent>
                    </Popover>
                     <div className="relative">
                        <Clock className="absolute left-3 top-1/2 -translate-y-1/2 size-4 text-muted-foreground pointer-events-none" />
                        <Input
                            type="time"
                            value={newAppointmentTime}
                            onChange={(e) => setNewAppointmentTime(e.target.value)}
                            className="pl-8 w-32 bg-transparent"
                        />
                    </div>
                     <div className="relative">
                        <MapPin className="absolute left-3 top-1/2 -translate-y-1/2 size-4 text-muted-foreground pointer-events-none" />
                        <Input
                            type="text"
                            placeholder="Adresse"
                            value={newAppointmentAddress}
                            onChange={(e) => setNewAppointmentAddress(e.target.value)}
                            className="pl-8 flex-grow min-w-[150px] bg-transparent"
                        />
                    </div>
                    <Button onClick={handleAddAppointment} size="icon"><Plus /></Button>
                </div>
            </CardContent>
        </Card>
        <Card className="bg-yellow-500/10 border-yellow-500/20">
            <CardHeader>
                <CardTitle className="font-headline tracking-wide text-lg">{t('pages.weeksPage.tasksTitle')}</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
                 {undatedTasks.length > 0 && (
                    <div className="space-y-2">
                        <AnimatePresence>
                        {undatedTasks.map(task => (
                            <motion.div 
                                key={task.id}
                                layout
                                initial={{ opacity: 0, y: -10 }}
                                animate={{ opacity: 1, y: 0 }}
                                exit={{ opacity: 0, x: -20 }}
                                className="flex items-center gap-2 group"
                            >
                                <Checkbox id={`task-list-${task.id}`} checked={task.completed} onCheckedChange={() => handleToggleTask(task.id)} />
                                <label htmlFor={`task-list-${task.id}`} className={cn("flex-1 text-sm", task.completed && "line-through text-muted-foreground")}>
                                    {task.text}
                                </label>
                                <Button variant="ghost" size="icon" onClick={() => handleRemoveTask(task.id)} className="opacity-0 group-hover:opacity-100 size-7">
                                    <Trash2 className="size-4 text-destructive" />
                                </Button>
                            </motion.div>
                        ))}
                        </AnimatePresence>
                    </div>
                )}
                <div className="flex gap-2 items-center pt-2" onKeyDown={(e) => e.key === 'Enter' && handleAddTask()}>
                    <Input 
                        placeholder={t('pages.weeksPage.newTaskPlaceholder')}
                        value={newTaskText}
                        onChange={(e) => setNewTaskText(e.target.value)}
                        className="flex-grow"
                    />
                    <Popover>
                      <PopoverTrigger asChild>
                        <Button variant="outline" className={cn("w-auto justify-start text-left font-normal", !newTaskDate && "text-muted-foreground")}>
                            <CalendarIcon className="mr-2 h-4 w-4" />
                            {newTaskDate ? format(newTaskDate, 'PPP', {locale}) : <span>Date</span>}
                        </Button>
                      </PopoverTrigger>
                      <PopoverContent className="w-auto p-0">
                          <Calendar mode="single" selected={newTaskDate} onSelect={setNewTaskDate} initialFocus />
                      </PopoverContent>
                    </Popover>
                    <Button onClick={handleAddTask} size="icon"><Plus /></Button>
                </div>
            </CardContent>
        </Card>
      </div>
    </div>
  );
}
