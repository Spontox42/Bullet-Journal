
"use client";

import React, { useState, useMemo, useEffect } from 'react';
import { format, parseISO } from 'date-fns';
import { fr, enUS } from 'date-fns/locale';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Target, Plus, Trash2, Calendar as CalendarIcon, FolderKanban, Clock, MapPin } from 'lucide-react';
import { cn } from '@/lib/utils';
import { AnimatePresence, motion } from 'framer-motion';
import { Checkbox } from '@/components/ui/checkbox';
import { Popover, PopoverContent, PopoverTrigger } from '@/components/ui/popover';
import { Calendar } from '@/components/ui/calendar';
import { DateRange } from 'react-day-picker';
import { ScrollArea } from '@/components/ui/scroll-area';
import { useLanguage } from '@/components/LanguageProvider';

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

const getTasksStorageKey = () => `global_tasks_v1`;
const getAppointmentsStorageKey = () => 'sharedAppointments_v1';

export default function ProjetsPage() {
  const { t, language } = useLanguage();
  const [tasks, setTasks] = useState<Task[]>([]);
  const [appointments, setAppointments] = useState<Appointment[]>([]);
  const [hydrated, setHydrated] = useState(false);

  const [newTaskText, setNewTaskText] = useState('');
  const [newTaskDate, setNewTaskDate] = useState<Date | undefined>(undefined);
  
  const [newAppointmentText, setNewAppointmentText] = useState('');
  const [newAppointmentDate, setNewAppointmentDate] = useState<Date | undefined>(undefined);
  const [newAppointmentTime, setNewAppointmentTime] = useState('');
  const [newAppointmentAddress, setNewAppointmentAddress] = useState('');
  
  const locale = language === 'fr' ? fr : enUS;

  useEffect(() => {
    try {
      const savedTasks = localStorage.getItem(getTasksStorageKey());
      if (savedTasks) setTasks(JSON.parse(savedTasks));

      const savedAppointments = localStorage.getItem(getAppointmentsStorageKey());
      if (savedAppointments) setAppointments(JSON.parse(savedAppointments));

    } catch (error) {
      console.error("Failed to load from localStorage", error);
    }
    setHydrated(true);
  }, []);

  useEffect(() => {
    if (hydrated) {
      try {
        localStorage.setItem(getTasksStorageKey(), JSON.stringify(tasks));
        localStorage.setItem(getAppointmentsStorageKey(), JSON.stringify(appointments));
      } catch (error) {
        console.error("Failed to save to localStorage", error);
      }
    }
  }, [tasks, appointments, hydrated]);

  // Tasks handlers
  const handleAddTask = () => {
    if (newTaskText.trim() === '') return;
    const newTask: Task = { id: Date.now().toString(), text: newTaskText.trim(), completed: false, date: newTaskDate ? format(newTaskDate, 'yyyy-MM-dd') : undefined };
    setTasks(prev => [...prev, newTask]);
    setNewTaskText('');
    setNewTaskDate(undefined);
  }

  const handleToggleTask = (id: string) => {
    setTasks(prev =>
      prev.map(task => task.id === id ? { ...task, completed: !task.completed } : task)
    );
  }

  const handleRemoveTask = (id: string) => {
    setTasks(prev => prev.filter(task => task.id !== id));
  }

  // Appointments handlers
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
    setAppointments(prev =>
      prev.map(apt => (apt.id === id ? { ...apt, completed: !apt.completed } : apt))
    );
  };

  const handleRemoveAppointment = (id: string) => {
      setAppointments(prev => prev.filter(apt => apt.id !== id) );
  };

  if (!hydrated) {
    return null;
  }

  return (
    <div className="space-y-8">
      <header>
        <h1 className="text-4xl font-bold font-headline tracking-tight flex items-center gap-3">
          <FolderKanban className="text-primary" /> {t('pages.projects.title')}
        </h1>
        <p className="text-muted-foreground mt-2">
          {t('pages.projects.description')}
        </p>
      </header>
      
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 items-start">
        <Card className="bg-purple-500/10 border-purple-500/20">
          <CardHeader>
            <CardTitle className="font-headline tracking-wide">Rendez-vous</CardTitle>
          </CardHeader>
          <CardContent>
            <ScrollArea className="h-64 mb-4">
              <ul className="space-y-2 pr-4">
                {appointments.sort((a, b) => (a.date && b.date) ? a.date.localeCompare(b.date) : 0).map(apt => (
                  <li key={apt.id} className="flex items-center gap-2 text-sm group p-1">
                    <Checkbox id={`recap-apt-${apt.id}`} checked={apt.completed} onCheckedChange={() => handleToggleAppointment(apt.id)} />
                    <label htmlFor={`recap-apt-${apt.id}`} className={cn("flex-1", apt.completed && "line-through text-muted-foreground")}>
                      <span className="font-semibold">{apt.date ? format(parseISO(apt.date), 'eee dd/MM', { locale }) : ''}{apt.time ? ` à ${apt.time}` : ''} :</span> {apt.text}
                      {apt.address && <span className="text-muted-foreground italic ml-2">({apt.address})</span>}
                    </label>
                    <Button variant="ghost" size="icon" onClick={() => handleRemoveAppointment(apt.id)} className="opacity-0 group-hover:opacity-100 size-7"><Trash2 className="size-4 text-destructive" /></Button>
                  </li>
                ))}
              </ul>
            </ScrollArea>
            <div className="flex flex-wrap gap-2 items-center pt-4 border-t" onKeyDown={(e) => e.key === 'Enter' && handleAddAppointment()}>
              <Input placeholder="Nouveau rendez-vous..." value={newAppointmentText} onChange={(e) => setNewAppointmentText(e.target.value)} className="flex-grow min-w-[150px]" />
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
                <Input type="time" value={newAppointmentTime} onChange={(e) => setNewAppointmentTime(e.target.value)} className="pl-8 w-32 bg-transparent" />
              </div>
              <div className="relative">
                <MapPin className="absolute left-3 top-1/2 -translate-y-1/2 size-4 text-muted-foreground pointer-events-none" />
                <Input type="text" placeholder="Adresse" value={newAppointmentAddress} onChange={(e) => setNewAppointmentAddress(e.target.value)} className="pl-8 flex-grow min-w-[150px] bg-transparent" />
              </div>
              <Button onClick={handleAddAppointment} size="icon"><Plus /></Button>
            </div>
          </CardContent>
        </Card>
        
        <Card className="bg-yellow-500/10 border-yellow-500/20">
          <CardHeader>
            <CardTitle className="font-headline tracking-wide">Tâches à faire</CardTitle>
          </CardHeader>
          <CardContent className="space-y-2">
            <ScrollArea className="h-64">
              <AnimatePresence>
                {tasks.map(task => (
                  <motion.div 
                    key={task.id}
                    layout
                    initial={{ opacity: 0, y: -10 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, x: -20 }}
                    className="flex items-center gap-2 group text-sm p-1"
                  >
                    <Checkbox id={`task-${task.id}`} checked={task.completed} onCheckedChange={() => handleToggleTask(task.id)} />
                    <label htmlFor={`task-${task.id}`} className={cn("flex-1", task.completed && "line-through text-muted-foreground")}>
                      {task.date && <span className="font-semibold text-yellow-700 mr-2">({format(parseISO(task.date), 'dd/MM')})</span>}
                      {task.text}
                    </label>
                    <Button variant="ghost" size="icon" onClick={() => handleRemoveTask(task.id)} className="opacity-0 group-hover:opacity-100 size-7"><Trash2 className="size-4 text-destructive" /></Button>
                  </motion.div>
                ))}
              </AnimatePresence>
            </ScrollArea>
            <div className="flex gap-2 pt-4 border-t" onKeyDown={(e) => e.key === 'Enter' && handleAddTask()}>
              <Input placeholder="Nouvelle tâche..." value={newTaskText} onChange={(e) => setNewTaskText(e.target.value)} className="flex-grow" />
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
