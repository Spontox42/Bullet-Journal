"use client";

import React, { useState, useMemo, useEffect } from 'react';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter, DialogClose } from "@/components/ui/dialog"
import { Plus, Trash2, Pencil, ChevronLeft, ChevronRight, Dumbbell, Clock, Target } from 'lucide-react';
import { startOfWeek, addDays, format, addWeeks, subWeeks, isSameDay, endOfWeek } from 'date-fns';
import { fr, enUS } from 'date-fns/locale';
import { cn } from '@/lib/utils';
import { AnimatePresence, motion } from 'framer-motion';
import { Label } from '@/components/ui/label';
import { Progress } from '@/components/ui/progress';
import { useLanguage } from '@/components/LanguageProvider';
import { Checkbox } from '@/components/ui/checkbox';


interface SportActivity {
  id: string;
  name: string;
  weeklyGoal?: number;
  specificDays?: string[]; // e.g., ['Lundi', 'Jeudi']
  specificTime?: string; // e.g., '08:00'
  color?: string;
}

interface CompletionLog {
  [dateKey: string]: {
    [activityId: string]: boolean;
  };
}

const colorOptions = [
    { value: 'bg-blue-500/20 text-blue-800 border-blue-500/30 dark:text-blue-200', label: 'Bleu' },
    { value: 'bg-green-500/20 text-green-800 border-green-500/30 dark:text-green-200', label: 'Vert' },
    { value: 'bg-yellow-500/20 text-yellow-800 border-yellow-500/30 dark:text-yellow-200', label: 'Jaune' },
    { value: 'bg-orange-500/20 text-orange-800 border-orange-500/30 dark:text-orange-200', label: 'Orange' },
    { value: 'bg-red-500/20 text-red-800 border-red-500/30 dark:text-red-200', label: 'Rouge' },
    { value: 'bg-purple-500/20 text-purple-800 border-purple-500/30 dark:text-purple-200', label: 'Violet' },
];

const getLocalStorageKey = (base: string) => `sportTracker_v3_${base}`;

export default function SportTrackerPage() {
  const { t, language } = useLanguage();
  const locale = language === 'fr' ? fr : enUS;

  const [activities, setActivities] = useState<SportActivity[]>([]);
  const [completionLog, setCompletionLog] = useState<CompletionLog>({});
  
  const [isActivityDialogOpen, setIsActivityDialogOpen] = useState(false);
  const [editingActivity, setEditingActivity] = useState<SportActivity | null>(null);

  const [currentDate, setCurrentDate] = useState(new Date());
  const [hydrated, setHydrated] = useState(false);

  const [activityName, setActivityName] = useState('');
  const [weeklyGoal, setWeeklyGoal] = useState<number | undefined>(undefined);
  const [specificTime, setSpecificTime] = useState<string | undefined>(undefined);
  const [activityColor, setActivityColor] = useState<string | undefined>(undefined);

  const firstDayOfWeek = useMemo(() => startOfWeek(currentDate, { weekStartsOn: 1 }), [currentDate]);
  const lastDayOfWeek = useMemo(() => endOfWeek(currentDate, { weekStartsOn: 1 }), [currentDate]);
  const daysInWeek = useMemo(() => Array.from({ length: 7 }).map((_, i) => addDays(firstDayOfWeek, i)), [firstDayOfWeek]);

  useEffect(() => {
    try {
      const storedActivities = localStorage.getItem(getLocalStorageKey('activities'));
      if (storedActivities) {
        setActivities(JSON.parse(storedActivities));
      }
      const storedCompletionLog = localStorage.getItem(getLocalStorageKey('completionLog'));
      if (storedCompletionLog) {
        setCompletionLog(JSON.parse(storedCompletionLog));
      }
    } catch (error) { console.error("Failed to load from localStorage", error); }
    setHydrated(true);
  }, []);
  
  useEffect(() => {
    if (hydrated) {
        try {
            localStorage.setItem(getLocalStorageKey('activities'), JSON.stringify(activities));
            localStorage.setItem(getLocalStorageKey('completionLog'), JSON.stringify(completionLog));
        } catch (error) {
            console.error("Failed to save to localStorage", error);
        }
    }
  }, [activities, completionLog, hydrated]);

  const openEditDialog = (activity: SportActivity | null) => {
    setEditingActivity(activity);
    setActivityName(activity?.name || '');
    setWeeklyGoal(activity?.weeklyGoal);
    setSpecificTime(activity?.specificTime);
    setActivityColor(activity?.color || colorOptions[0].value);
    setIsActivityDialogOpen(true);
  }

  const handleSaveActivity = () => {
    if (!activityName.trim()) return;
    
    if (editingActivity) {
      setActivities(prev => prev.map(act => act.id === editingActivity.id ? { ...act, name: activityName, weeklyGoal, specificDays: [], specificTime, color: activityColor } : act));
    } else {
      const newActivity: SportActivity = {
        id: Date.now().toString(),
        name: activityName,
        weeklyGoal,
        specificDays: [],
        specificTime,
        color: activityColor,
      };
      setActivities(prev => [...prev, newActivity]);
    }
    setIsActivityDialogOpen(false);
  }
  
  const handleDeleteActivity = (id: string) => {
    setActivities(prev => prev.filter(act => act.id !== id));
    const newLog = { ...completionLog };
    Object.keys(newLog).forEach(dateKey => {
      if (newLog[dateKey][id] !== undefined) {
        delete newLog[dateKey][id];
        if (Object.keys(newLog[dateKey]).length === 0) {
          delete newLog[dateKey];
        }
      }
    });
    setCompletionLog(newLog);
  }
  
  const toggleCompletion = (dateKey: string, activityId: string) => {
      setCompletionLog(prev => {
          const dayCompletion = prev[dateKey] || {};
          const newDayCompletion = { ...dayCompletion, [activityId]: !dayCompletion[activityId] };
          
          const newCompletionLog = { ...prev };
          if (Object.values(newDayCompletion).every(v => !v)) {
              delete newCompletionLog[dateKey];
          } else {
              newCompletionLog[dateKey] = newDayCompletion;
          }
          return newCompletionLog;
      });
  }

  const navigate = (direction: 'prev' | 'next') => {
    setCurrentDate(current => direction === 'prev' ? subWeeks(current, 1) : addWeeks(current, 1));
  }
  
  const weeklySummary = useMemo(() => {
    return activities.map(activity => {
        const completedCount = daysInWeek.reduce((acc, day) => {
            const dateKey = format(day, 'yyyy-MM-dd');
            if (completionLog[dateKey]?.[activity.id]) {
                return acc + 1;
            }
            return acc;
        }, 0);

        return {
            activityId: activity.id,
            activityName: activity.name,
            weeklyGoal: activity.weeklyGoal,
            completedCount: completedCount
        };
    });
  }, [activities, completionLog, daysInWeek]);
  
  const TrackerTable = () => {
    const today = new Date();
    return (
        <div className="overflow-x-auto">
            <table className="w-full text-sm">
                <thead>
                    <tr className="border-b">
                        <th className="p-3 text-left font-semibold min-w-[200px]">Activité</th>
                        {daysInWeek.map(day => (
                            <th key={day.toISOString()} className={cn("p-3 text-center font-semibold w-16", hydrated && isSameDay(day, today) && "text-primary")}>
                                <div className="capitalize">{format(day, 'eee', { locale })}</div>
                                <div>{format(day, 'd')}</div>
                            </th>
                        ))}
                        <th className="p-3 text-center font-semibold w-24">Total</th>
                    </tr>
                </thead>
                <tbody>
                    <AnimatePresence>
                        {activities.map((activity, index) => {
                            const weeklyTotal = daysInWeek.reduce((acc, day) => {
                                const dateKey = format(day, 'yyyy-MM-dd');
                                return acc + (completionLog[dateKey]?.[activity.id] ? 1 : 0);
                            }, 0);
                            const colorClass = activity.color || colorOptions[index % colorOptions.length];
                            return (
                                <motion.tr 
                                    key={activity.id} 
                                    className={cn("border-b", colorClass)}
                                    layout
                                    initial={{ opacity: 0 }}
                                    animate={{ opacity: 1 }}
                                    exit={{ opacity: 0, x: -20, transition: { duration: 0.2 } }}
                                >
                                    <td className="p-3 font-medium">
                                        <div>{activity.name}</div>
                                        {activity.specificTime && <div className="text-xs text-muted-foreground">{activity.specificTime}</div>}
                                    </td>
                                    {daysInWeek.map(day => {
                                        const dateKey = format(day, 'yyyy-MM-dd');
                                        const isChecked = completionLog[dateKey]?.[activity.id] || false;
                                        return (
                                            <td key={day.toISOString()} className="p-3 text-center">
                                                <Checkbox 
                                                    checked={isChecked} 
                                                    onCheckedChange={() => toggleCompletion(dateKey, activity.id)}
                                                    aria-label={`Marquer ${activity.name} comme fait pour le ${format(day, 'd MMM')}`}
                                                />
                                            </td>
                                        )
                                    })}
                                    <td className="p-3 text-center font-bold">
                                        {weeklyTotal} {activity.weeklyGoal && `/ ${activity.weeklyGoal}`}
                                    </td>
                                </motion.tr>
                            )
                        })}
                    </AnimatePresence>
                </tbody>
            </table>
            {activities.length === 0 && (
                 <div className="text-center py-12 text-muted-foreground">
                    <p>Aucune activité ajoutée pour le moment.</p>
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
            <Dumbbell className="text-primary" /> {t('pages.trackers.sport.title')}
          </h1>
          <p className="text-muted-foreground mt-2 capitalize">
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

      <Card>
        <CardHeader>
          <div className="flex items-center justify-between">
            <CardTitle>{t('pages.trackers.sport.activitiesTitle')}</CardTitle>
            <Button onClick={() => openEditDialog(null)}>
              <Plus className="mr-2 size-4" /> {t('pages.trackers.sport.addActivity')}
            </Button>
          </div>
          <CardDescription>
            {t('pages.trackers.sport.activitiesDescription')}
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-3">
            {activities.length === 0 && <p className="text-muted-foreground text-center py-4">{t('pages.trackers.sport.noActivity')}</p>}
            <AnimatePresence>
            {activities.map(act => (
                <motion.div
                    key={act.id}
                    layout
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    exit={{ opacity: 0, x: -20 }}
                    className={cn("flex items-center justify-between p-3 rounded-lg bg-muted/50 group border", act.color)}
                >
                    <div className="flex flex-col sm:flex-row sm:items-center gap-x-4 gap-y-1">
                        <p className="font-semibold">{act.name}</p>
                        <div className="flex items-center gap-4 text-sm text-muted-foreground">
                            {act.weeklyGoal && <div className="flex items-center gap-1"><Target className="size-4" /> {t('pages.trackers.sport.goalPerWeek', { count: act.weeklyGoal })}</div>}
                            {act.specificTime && <div className="flex items-center gap-1"><Clock className="size-4" /> {act.specificTime}</div>}
                        </div>
                    </div>
                    <div className="flex items-center">
                        <Button variant="ghost" size="icon" onClick={() => openEditDialog(act)}><Pencil className="size-4"/></Button>
                        <Button variant="ghost" size="icon" onClick={() => handleDeleteActivity(act.id)}><Trash2 className="size-4 text-destructive"/></Button>
                    </div>
                </motion.div>
            ))}
            </AnimatePresence>
        </CardContent>
      </Card>
      
      <Card>
        <CardHeader>
            <CardTitle>{t('pages.trackers.sport.goalsTitle')}</CardTitle>
            <CardDescription>{t('pages.trackers.sport.goalsDescription')}</CardDescription>
        </CardHeader>
        <CardContent className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {weeklySummary.filter(s => s.weeklyGoal).map(summary => (
                <div key={summary.activityId} className="p-4 rounded-lg bg-muted/50 space-y-2">
                    <p className="font-semibold">{summary.activityName}</p>
                    <Progress value={(summary.completedCount / (summary.weeklyGoal || 1)) * 100} className="h-2" />
                    <p className="text-sm text-right text-muted-foreground">{summary.completedCount} / {summary.weeklyGoal}</p>
                </div>
            ))}
            {weeklySummary.filter(s => s.weeklyGoal).length === 0 && (
                <p className="text-muted-foreground text-center col-span-full py-4">{t('pages.trackers.sport.noGoals')}</p>
            )}
        </CardContent>
      </Card>

      <Card className="bg-card/80 backdrop-blur-sm">
            <CardHeader>
                <div className="flex items-center justify-between">
                    <CardTitle className="font-headline tracking-wide">{t('pages.trackers.sport.planningTitle')}</CardTitle>
                </div>
            </CardHeader>
            <CardContent>
                <TrackerTable />
            </CardContent>
       </Card>

      <Dialog open={isActivityDialogOpen} onOpenChange={setIsActivityDialogOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>{editingActivity ? t('pages.trackers.sport.editActivity') : t('pages.trackers.sport.newActivity')}</DialogTitle>
          </DialogHeader>
          <div className="grid gap-4 py-4">
            <div className="grid grid-cols-4 items-center gap-4">
              <Label htmlFor="name" className="text-right">{t('pages.trackers.sport.name')}</Label>
              <Input id="name" value={activityName} onChange={e => setActivityName(e.target.value)} className="col-span-3" />
            </div>
            <div className="grid grid-cols-4 items-center gap-4">
              <Label htmlFor="goal" className="text-right">{t('pages.trackers.sport.goal')}</Label>
              <Input id="goal" type="number" value={weeklyGoal || ''} onChange={e => setWeeklyGoal(e.target.value ? parseInt(e.target.value) : undefined)} className="col-span-3" placeholder={t('pages.trackers.sport.goalPlaceholder')} />
            </div>
             <div className="grid grid-cols-4 items-center gap-4">
                <Label htmlFor="time" className="text-right">{t('pages.trackers.sport.time')}</Label>
                <Input id="time" type="time" value={specificTime || ''} onChange={e => setSpecificTime(e.target.value)} className="col-span-3"/>
            </div>
             <div className="grid grid-cols-4 items-center gap-4">
                <Label className="text-right">{t('pages.trackers.sport.color')}</Label>
                <div className="col-span-3 flex flex-wrap gap-2">
                    {colorOptions.map(color => (
                        <button
                            key={color.value}
                            onClick={() => setActivityColor(color.value)}
                            className={cn(
                                "size-8 rounded-full border-2",
                                color.value,
                                activityColor === color.value ? 'border-ring' : 'border-transparent'
                            )}
                            aria-label={`${t('pages.trackers.sport.color')} ${color.label}`}
                        />
                    ))}
                </div>
            </div>
          </div>
          <DialogFooter>
            <DialogClose asChild><Button variant="ghost">{t('common.cancel')}</Button></DialogClose>
            <Button onClick={handleSaveActivity}>{t('common.save')}</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}
