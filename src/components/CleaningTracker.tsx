
"use client";

import React, { useState, useMemo, useEffect } from 'react';
import { usePathname } from 'next/navigation';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter, DialogClose } from "@/components/ui/dialog"
import { Plus, Trash2, Pencil, ChevronLeft, ChevronRight } from 'lucide-react';
import { startOfWeek, addDays, format, addWeeks, subWeeks, isSameDay } from 'date-fns';
import { fr } from 'date-fns/locale';
import { cn } from '@/lib/utils';
import { AnimatePresence, motion } from 'framer-motion';
import { Checkbox } from '@/components/ui/checkbox';
import { Label } from '@/components/ui/label';

interface Task {
  id: string;
  name: string;
  weeklyGoal?: number;
  color?: string;
}

interface CompletionLog {
    [dateKey: string]: {
        [taskId: string]: boolean;
    }
}

const colorOptions = [
    'bg-blue-500/10 border-blue-500/20 text-blue-800 dark:text-blue-200',
    'bg-green-500/10 border-green-500/20 text-green-800 dark:text-green-200',
    'bg-yellow-500/10 border-yellow-500/20 text-yellow-800 dark:text-yellow-200',
    'bg-orange-500/10 border-orange-500/20 text-orange-800 dark:text-orange-200',
    'bg-red-500/10 border-red-500/20 text-red-800 dark:text-red-200',
    'bg-purple-500/10 border-purple-500/20 text-purple-800 dark:text-purple-200',
    'bg-pink-500/10 border-pink-500/20 text-pink-800 dark:text-pink-200',
];
const colorCount = colorOptions.length;

const getLocalStorageKey = (base: string) => `cleaningTracker_${base}`;

export function CleaningTracker({ title: defaultTitle, icon }: { title: string; icon: React.ReactNode; }) {
  const [tasks, setTasks] = useState<Task[]>([]);
  const [completion, setCompletion] = useState<CompletionLog>({});

  const [isTaskDialogOpen, setIsTaskDialogOpen] = useState(false);
  const [editingTask, setEditingTask] = useState<Task | null>(null);
  const [taskName, setTaskName] = useState('');
  const [taskWeeklyGoal, setTaskWeeklyGoal] = useState<number | undefined>(undefined);
  
  const [title, setTitle] = useState(defaultTitle);
  const pathname = usePathname();
  
  const [currentDate, setCurrentDate] = useState(new Date());
  const [hydrated, setHydrated] = useState(false);

  useEffect(() => {
    try {
      const storedLabels = localStorage.getItem('trackerLabels');
      if (storedLabels) {
        const labels = JSON.parse(storedLabels);
        setTitle(labels[pathname] || defaultTitle);
      }
      const storedTasks = localStorage.getItem(getLocalStorageKey('tasks'));
      if (storedTasks) {
          setTasks(JSON.parse(storedTasks));
      }
      const storedCompletion = localStorage.getItem(getLocalStorageKey('completion'));
      if (storedCompletion) {
          setCompletion(JSON.parse(storedCompletion));
      }
    } catch (error) { console.error(error); }
    setHydrated(true);
  }, [pathname, defaultTitle]);

  useEffect(() => {
    if (hydrated) {
        try {
            localStorage.setItem(getLocalStorageKey('tasks'), JSON.stringify(tasks));
            localStorage.setItem(getLocalStorageKey('completion'), JSON.stringify(completion));
        } catch (error) {
            console.error("Failed to save to localStorage", error);
        }
    }
  }, [tasks, completion, hydrated]);


  const firstDayOfWeek = useMemo(() => startOfWeek(currentDate, { weekStartsOn: 1 }), [currentDate]);
  const daysInWeek = useMemo(() => Array.from({ length: 7 }).map((_, i) => addDays(firstDayOfWeek, i)), [firstDayOfWeek]);

  const openEditDialog = (task: Task | null) => {
    setEditingTask(task);
    setTaskName(task ? task.name : '');
    setTaskWeeklyGoal(task ? task.weeklyGoal : undefined);
    setIsTaskDialogOpen(true);
  }

  const handleSaveTask = () => {
    if (taskName.trim() === '') return;

    if (editingTask) {
        setTasks(tasks.map(t => t.id === editingTask.id ? { ...t, name: taskName, weeklyGoal: taskWeeklyGoal } : t));
    } else {
        const newTask: Task = {
            id: Date.now().toString(),
            name: taskName,
            weeklyGoal: taskWeeklyGoal,
            color: colorOptions[tasks.length % colorCount],
        };
        setTasks([...tasks, newTask]);
    }

    setIsTaskDialogOpen(false);
  }

  const handleDeleteTask = (taskId: string) => {
      setTasks(tasks.filter(t => t.id !== taskId));
      const newCompletion = {...completion};
      Object.keys(newCompletion).forEach(dateKey => {
          delete newCompletion[dateKey][taskId];
      });
      setCompletion(newCompletion);
  }

  const toggleTaskCompletion = (dateKey: string, taskId: string) => {
      setCompletion(prev => {
          const dayCompletion = prev[dateKey] || {};
          const newDayCompletion = { ...dayCompletion, [taskId]: !dayCompletion[taskId] };
          
          const newCompletion = { ...prev };
          if (Object.values(newDayCompletion).every(v => !v)) {
              delete newCompletion[dateKey];
          } else {
              newCompletion[dateKey] = newDayCompletion;
          }
          return newCompletion;
      });
  }
  
  const navigate = (direction: 'prev' | 'next') => {
    setCurrentDate(current => direction === 'prev' ? subWeeks(current, 1) : addWeeks(current, 1));
  }
  
  const TrackerTable = () => {
    const today = new Date();
    return (
        <div className="overflow-x-auto">
            <table className="w-full text-sm">
                <thead>
                    <tr className="border-b">
                        <th className="p-3 text-left font-semibold min-w-[200px]">Tâche</th>
                        {daysInWeek.map(day => (
                            <th key={day.toISOString()} className={cn("p-3 text-center font-semibold w-16", hydrated && isSameDay(day, today) && "text-primary")}>
                                <div className="capitalize">{format(day, 'eee', { locale: fr })}</div>
                                <div>{format(day, 'd')}</div>
                            </th>
                        ))}
                        <th className="p-3 text-center font-semibold w-24">Total</th>
                        <th className="p-3 w-28"></th>
                    </tr>
                </thead>
                <tbody>
                    <AnimatePresence>
                        {tasks.map((task, index) => {
                            const weeklyTotal = daysInWeek.reduce((acc, day) => {
                                const dateKey = format(day, 'yyyy-MM-dd');
                                return acc + (completion[dateKey]?.[task.id] ? 1 : 0);
                            }, 0);
                            const colorClass = task.color || colorOptions[index % colorCount];
                            return (
                                <motion.tr 
                                    key={task.id} 
                                    className={cn("border-b", colorClass)}
                                    layout
                                    initial={{ opacity: 0 }}
                                    animate={{ opacity: 1 }}
                                    exit={{ opacity: 0, x: -20, transition: { duration: 0.2 } }}
                                >
                                    <td className="p-3 font-medium">
                                        <div>{task.name}</div>
                                    </td>
                                    {daysInWeek.map(day => {
                                        const dateKey = format(day, 'yyyy-MM-dd');
                                        const isChecked = completion[dateKey]?.[task.id] || false;
                                        return (
                                            <td key={day.toISOString()} className="p-3 text-center">
                                                <Checkbox 
                                                    checked={isChecked} 
                                                    onCheckedChange={() => toggleTaskCompletion(dateKey, task.id)}
                                                    aria-label={`Marquer ${task.name} comme fait pour le ${format(day, 'd MMM')}`}
                                                />
                                            </td>
                                        )
                                    })}
                                    <td className="p-3 text-center font-bold">
                                        {weeklyTotal} {task.weeklyGoal && `/ ${task.weeklyGoal}`}
                                    </td>
                                    <td className="p-3 text-center">
                                        <div className="flex items-center justify-center">
                                            <Button variant="ghost" size="icon" onClick={() => openEditDialog(task)} aria-label="Modifier">
                                                <Pencil className="size-4" />
                                            </Button>
                                            <Button variant="ghost" size="icon" onClick={() => handleDeleteTask(task.id)} aria-label="Supprimer">
                                                <Trash2 className="size-4 text-destructive" />
                                            </Button>
                                        </div>
                                    </td>
                                </motion.tr>
                            )
                        })}
                    </AnimatePresence>
                </tbody>
            </table>
            {tasks.length === 0 && (
                 <div className="text-center py-12 text-muted-foreground">
                    <p>Aucune tâche ajoutée pour le moment.</p>
                </div>
            )}
        </div>
    );
  }

  return (
    <div className="space-y-8">
        <header className="flex flex-col md:flex-row md:items-center md:justify-between">
           <div>
            <h1 className="text-4xl font-bold font-headline tracking-tight flex items-center gap-3">
              {icon} {title}
            </h1>
           <p className="text-muted-foreground mt-2 capitalize">
              Semaine du {format(firstDayOfWeek, 'd MMMM yyyy', { locale: fr })}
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
                <div className="flex items-center justify-between">
                    <CardTitle className="font-headline tracking-wide">Planning de la semaine</CardTitle>
                    <Button onClick={() => openEditDialog(null)}><Plus className="mr-2 size-4" /> Ajouter une tâche</Button>
                </div>
            </CardHeader>
            <CardContent>
                <TrackerTable />
            </CardContent>
       </Card>

        {/* Add/Edit Task Dialog */}
        <Dialog open={isTaskDialogOpen} onOpenChange={setIsTaskDialogOpen}>
            <DialogContent>
                <DialogHeader>
                    <DialogTitle>{editingTask ? 'Modifier la tâche' : 'Ajouter une tâche'}</DialogTitle>
                </DialogHeader>
                <div className="py-4 space-y-4">
                     <div>
                        <Label htmlFor="task-name">Nom de la tâche</Label>
                        <Input 
                            id="task-name" 
                            value={taskName} 
                            onChange={(e) => setTaskName(e.target.value)} 
                            placeholder="Ex: Nettoyer les sols" 
                            className="mt-1"
                        />
                    </div>
                     <div>
                        <Label htmlFor="task-weekly-goal">Objectif hebdomadaire (nombre de fois)</Label>
                         <Input 
                            id="task-weekly-goal"
                            type="number"
                            value={taskWeeklyGoal ?? ''}
                            onChange={(e) => setTaskWeeklyGoal(e.target.value ? parseInt(e.target.value, 10) : undefined)}
                            placeholder="Ex: 2"
                            min="1"
                            className="mt-1"
                        />
                    </div>
                </div>
                <DialogFooter>
                    <DialogClose asChild>
                        <Button variant="ghost">Annuler</Button>
                    </DialogClose>
                    <Button onClick={handleSaveTask}>Sauvegarder</Button>
                </DialogFooter>
            </DialogContent>
        </Dialog>
    </div>
  );
}
