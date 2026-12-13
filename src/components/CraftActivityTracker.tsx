"use client";

import React, { useState, useMemo, useEffect } from 'react';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter, DialogClose } from "@/components/ui/dialog"
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Plus, Trash2, Pencil, ChevronLeft, ChevronRight, Clock } from 'lucide-react';
import { startOfMonth, endOfMonth, eachDayOfInterval, getDay, format, addMonths, isSameDay, subMonths } from 'date-fns';
import { fr } from 'date-fns/locale';
import { cn } from '@/lib/utils';
import { AnimatePresence, motion } from 'framer-motion';
import { Label } from '@/components/ui/label';
import { useLanguage } from '@/components/LanguageProvider';

interface Craft {
  id: string;
  name: string;
  color: string;
}

interface LogEntry {
    id: string;
    activityId: string;
    duration: string; // e.g., "1h30" or "45m"
}

interface CraftLog {
    [dateKey: string]: LogEntry[];
}

const colorOptions = [
    { value: 'bg-rose-500', label: 'Rose' },
    { value: 'bg-blue-500', label: 'Bleu' },
    { value: 'bg-green-500', label: 'Vert' },
    { value: 'bg-yellow-500', label: 'Jaune' },
    { value: 'bg-orange-500', label: 'Orange' },
    { value: 'bg-purple-500', label: 'Violet' },
];

const getLocalStorageKey = (base: string) => `craftActivityTracker_v1_${base}`;

function parseDurationToHours(duration: string): number {
    if (!duration) return 0;
    
    let totalHours = 0;
    const durationStr = duration.toLowerCase();

    const hourMatches = durationStr.match(/(\d*\.?\d+)\s*h/);
    if (hourMatches) {
        totalHours += parseFloat(hourMatches[1]);
    }

    const minMatches = durationStr.match(/(\d+)\s*m/);
    if (minMatches) {
        totalHours += parseInt(minMatches[1], 10) / 60;
    }
    
    if (hourMatches && !minMatches) {
        const afterH = durationStr.split('h')[1].trim();
        if (afterH) {
            const potentialMinutes = parseInt(afterH, 10);
            if (!isNaN(potentialMinutes)) {
                 totalHours += potentialMinutes / 60;
            }
        }
    }
    
    if (!hourMatches && !minMatches) {
        const num = parseFloat(durationStr);
        if (!isNaN(num)) {
            totalHours = num;
        }
    }

    return totalHours;
}

export function CraftActivityTracker({ title: defaultTitle, icon }: { title: string; icon: React.ReactNode; }) {
  const { t } = useLanguage();
  const [crafts, setCrafts] = useState<Craft[]>([]);
  const [log, setLog] = useState<CraftLog>({});
  
  const [isCraftDialogOpen, setIsCraftDialogOpen] = useState(false);
  const [editingCraft, setEditingCraft] = useState<Craft | null>(null);

  const [currentDate, setCurrentDate] = useState(new Date());
  const [hydrated, setHydrated] = useState(false);

  const [craftName, setCraftName] = useState('');
  const [craftColor, setCraftColor] = useState<string>(colorOptions[0].value);

  const firstDayOfMonth = useMemo(() => startOfMonth(currentDate), [currentDate]);
  const lastDayOfMonth = useMemo(() => endOfMonth(currentDate), [currentDate]);
  const daysInMonth = useMemo(() => eachDayOfInterval({ start: firstDayOfMonth, end: lastDayOfMonth }), [firstDayOfMonth, lastDayOfMonth]);
  const startingDayIndex = useMemo(() => (getDay(firstDayOfMonth) === 0 ? 6 : getDay(firstDayOfMonth) - 1), [firstDayOfMonth]);

  useEffect(() => {
    try {
      const storedCrafts = localStorage.getItem(getLocalStorageKey('crafts'));
      if (storedCrafts) {
        setCrafts(JSON.parse(storedCrafts));
      } else {
        const initialCrafts = [
            { id: 'broderie', name: 'Broderie', color: colorOptions[0].value },
            { id: 'peinture', name: 'Peinture', color: colorOptions[1].value },
            { id: 'pyrogravure', name: 'Pyrogravure', color: colorOptions[2].value },
            { id: 'argile', name: 'Argile', color: colorOptions[3].value },
        ];
        setCrafts(initialCrafts);
      }
      const storedLog = localStorage.getItem(getLocalStorageKey('log'));
      if (storedLog) {
        setLog(JSON.parse(storedLog));
      }
    } catch (error) { console.error("Failed to load from localStorage", error); }
    setHydrated(true);
  }, []);
  
  useEffect(() => {
    if (hydrated) {
        try {
            localStorage.setItem(getLocalStorageKey('crafts'), JSON.stringify(crafts));
            localStorage.setItem(getLocalStorageKey('log'), JSON.stringify(log));
        } catch (error) {
            console.error("Failed to save to localStorage", error);
        }
    }
  }, [crafts, log, hydrated]);

  const monthlySummary = useMemo(() => {
    const summary: { [craftId: string]: { name: string, color: string, count: number, totalHours: number } } = {};

    crafts.forEach(craft => {
        summary[craft.id] = { name: craft.name, color: craft.color, count: 0, totalHours: 0 };
    });
    
    const monthKey = format(currentDate, 'yyyy-MM');

    for (const dateKey in log) {
        if (dateKey.startsWith(monthKey)) {
            const dayLog = log[dateKey];
            dayLog.forEach(entry => {
                if (summary[entry.activityId]) {
                    summary[entry.activityId].count++;
                    summary[entry.activityId].totalHours += parseDurationToHours(entry.duration);
                }
            });
        }
    }

    return Object.values(summary).filter(s => s.count > 0);
  }, [crafts, log, currentDate]);

  const formatDuration = (hours: number) => {
    if (hours === 0) return '0m';
    const h = Math.floor(hours);
    const m = Math.round((hours - h) * 60);
    if (h > 0 && m > 0) {
        return `${h}h${m.toString().padStart(2, '0')}`;
    } else if (h > 0) {
        return `${h}h`;
    } else {
        return `${m}m`;
    }
  }

  const openEditDialog = (craft: Craft | null) => {
    setEditingCraft(craft);
    setCraftName(craft?.name || '');
    setCraftColor(craft?.color || colorOptions[0].value);
    setIsCraftDialogOpen(true);
  }

  const handleSaveCraft = () => {
    if (!craftName.trim()) return;
    
    if (editingCraft) {
      setCrafts(prev => prev.map(c => c.id === editingCraft.id ? { ...c, name: craftName, color: craftColor } : c));
    } else {
      const newCraft: Craft = {
        id: Date.now().toString(),
        name: craftName,
        color: craftColor,
      };
      setCrafts(prev => [...prev, newCraft]);
    }
    setIsCraftDialogOpen(false);
  }
  
  const handleDeleteCraft = (id: string) => {
    setCrafts(prev => prev.filter(c => c.id !== id));
    // Also remove logs associated with this craft
    const newLog = { ...log };
    Object.keys(newLog).forEach(dateKey => {
      newLog[dateKey] = newLog[dateKey].filter(entry => entry.activityId !== id);
      if (newLog[dateKey].length === 0) {
        delete newLog[dateKey];
      }
    });
    setLog(newLog);
  }
  
  const handleAddLogEntry = (dayKey: string, entry: Omit<LogEntry, 'id'>) => {
    const newEntry = { ...entry, id: Date.now().toString() };
    setLog(prev => {
        const dayLog = prev[dayKey] || [];
        return { ...prev, [dayKey]: [...dayLog, newEntry] };
    });
  }

  const handleDeleteLogEntry = (dayKey: string, entryId: string) => {
    setLog(prev => {
        const dayLog = prev[dayKey].filter(e => e.id !== entryId);
        const newLog = { ...prev };
        if (dayLog.length === 0) {
            delete newLog[dayKey];
        } else {
            newLog[dayKey] = dayLog;
        }
        return newLog;
    });
  }

  const navigate = (direction: 'prev' | 'next') => {
    setCurrentDate(current => direction === 'prev' ? subMonths(current, 1) : addMonths(current, 1));
  }

  const LogPopover = ({ dayKey, closePopover }: { dayKey: string, closePopover: () => void }) => {
    const [activityId, setActivityId] = useState<string>('');
    const [duration, setDuration] = useState('');

    const handleSave = () => {
        if (!activityId || !duration.trim()) return;
        handleAddLogEntry(dayKey, { activityId, duration });
        closePopover();
    }

    return (
        <div className="space-y-4 pt-2">
            <div className="space-y-2">
                <Label>Activité</Label>
                <Select onValueChange={setActivityId} value={activityId}>
                    <SelectTrigger>
                        <SelectValue placeholder="Choisir une activité" />
                    </SelectTrigger>
                    <SelectContent>
                        {crafts.map(craft => (
                            <SelectItem key={craft.id} value={craft.id}>
                                <span className="flex items-center gap-2">
                                    <div className={cn("size-3 rounded-full", craft.color)} />
                                    {craft.name}
                                </span>
                            </SelectItem>
                        ))}
                    </SelectContent>
                </Select>
            </div>
             <div className="space-y-2">
                <Label>Durée</Label>
                <Input value={duration} onChange={e => setDuration(e.target.value)} placeholder="Ex: 1h30, 45m"/>
            </div>
            <Button onClick={handleSave} size="sm" className="w-full">Ajouter</Button>
        </div>
    )
  }

  const DayCell = ({ day }: { day: Date }) => {
    const dayKey = format(day, 'yyyy-MM-dd');
    const entries = log[dayKey] || [];
    const isToday = isSameDay(day, new Date());
    const [isPopoverOpen, setIsPopoverOpen] = useState(false);
    
    return (
        <Popover open={isPopoverOpen} onOpenChange={setIsPopoverOpen}>
            <PopoverTrigger asChild>
                <motion.div
                    whileHover={{ scale: 1.02 }}
                    className={cn(
                        "aspect-square flex flex-col items-start justify-between rounded-lg cursor-pointer transition-colors hover:bg-muted/50 border p-2 text-left relative overflow-hidden",
                        isToday && "border-2 border-primary"
                    )}
                >
                    <span className="font-bold text-sm">{format(day, 'd')}</span>
                    <div className="flex flex-wrap gap-1">
                        {entries.map(entry => {
                             const craft = crafts.find(c => c.id === entry.activityId);
                             return (
                                 <div key={entry.id} className={cn("size-3 rounded-full", craft?.color)} title={`${craft?.name}: ${entry.duration}`} />
                             )
                        })}
                    </div>
                </motion.div>
            </PopoverTrigger>
             <PopoverContent>
                <div className="space-y-2">
                    <h4 className="font-semibold text-center mb-2">Le {format(day, 'd MMMM', { locale: fr })}</h4>
                    {entries.length === 0 && <p className="text-sm text-muted-foreground text-center">Aucune activité.</p>}
                    {entries.map(entry => {
                        const craft = crafts.find(c => c.id === entry.activityId);
                        return (
                            <div key={entry.id} className="flex items-center justify-between text-sm p-1 rounded group">
                                <span className="flex items-center gap-2">
                                    <div className={cn("size-3 rounded-full", craft?.color)}/>
                                    {craft?.name}
                                </span>
                                <span className="text-muted-foreground">{entry.duration}</span>
                                 <Button variant="ghost" size="icon" className="size-5 opacity-0 group-hover:opacity-100" onClick={() => handleDeleteLogEntry(dayKey, entry.id)}>
                                    <Trash2 className="size-3 text-destructive" />
                                </Button>
                            </div>
                        )
                    })}
                     <hr className="my-2" />
                     <LogPopover dayKey={dayKey} closePopover={() => setIsPopoverOpen(false)} />
                </div>
            </PopoverContent>
        </Popover>
    )
  }

  const CalendarView = () => (
    <Card className="bg-card/80 backdrop-blur-sm">
      <CardContent className="p-4">
        <div className="grid grid-cols-7 gap-2 text-center font-medium text-muted-foreground text-sm">
          {['Lun', 'Mar', 'Mer', 'Jeu', 'Ven', 'Sam', 'Dim'].map(d => <div key={d}>{d}</div>)}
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

  return (
    <div className="space-y-8">
      <header className="flex flex-col md:flex-row md:items-center md:justify-between">
        <div>
          <h1 className="text-4xl font-bold font-headline tracking-tight flex items-center gap-3">
            {icon} {defaultTitle}
          </h1>
          <p className="text-muted-foreground mt-2 capitalize">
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
        <div className="lg:col-span-1 space-y-4">
           <Card>
            <CardHeader>
              <div className="flex items-center justify-between">
                <CardTitle>Mes Activités</CardTitle>
                <Button size="sm" onClick={() => openEditDialog(null)}>
                  <Plus className="mr-2 size-4" /> Ajouter
                </Button>
              </div>
              <CardDescription>Gérez vos types d'activités manuelles.</CardDescription>
            </CardHeader>
            <CardContent className="space-y-2">
              {crafts.map(craft => (
                <div key={craft.id} className="flex items-center justify-between p-2 rounded-md bg-muted/50 group">
                  <span className="flex items-center gap-2 font-medium">
                    <div className={cn("size-3 rounded-full", craft.color)} />
                    {craft.name}
                  </span>
                  <div className="flex">
                    <Button variant="ghost" size="icon" className="size-7" onClick={() => openEditDialog(craft)}><Pencil className="size-4"/></Button>
                    <Button variant="ghost" size="icon" className="size-7" onClick={() => handleDeleteCraft(craft.id)}><Trash2 className="size-4 text-destructive"/></Button>
                  </div>
                </div>
              ))}
               {crafts.length === 0 && <p className="text-sm text-muted-foreground text-center py-4">Aucune activité définie.</p>}
            </CardContent>
          </Card>
          <Card>
            <CardHeader>
                <CardTitle>Récapitulatif du mois</CardTitle>
            </CardHeader>
            <CardContent className="space-y-3">
              {monthlySummary.length > 0 ? (
                monthlySummary.map(item => (
                  <div key={item.name} className="flex justify-between items-center text-sm p-2 bg-muted/50 rounded-md">
                    <span className="flex items-center gap-2 font-medium">
                        <div className={cn("size-3 rounded-full", item.color)} />
                        {item.name}
                    </span>
                    <span className="text-muted-foreground">
                        {item.count} fois, {formatDuration(item.totalHours)}
                    </span>
                  </div>
                ))
              ) : (
                <p className="text-sm text-muted-foreground text-center">Aucune activité ce mois-ci.</p>
              )}
            </CardContent>
          </Card>
        </div>
      </div>

      <Dialog open={isCraftDialogOpen} onOpenChange={setIsCraftDialogOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>{editingCraft ? 'Modifier' : 'Ajouter'} une activité</DialogTitle>
          </DialogHeader>
          <div className="grid gap-4 py-4">
            <div className="space-y-2">
              <Label htmlFor="craft-name">Nom</Label>
              <Input id="craft-name" value={craftName} onChange={e => setCraftName(e.target.value)} />
            </div>
            <div className="space-y-2">
              <Label>Couleur</Label>
              <div className="flex flex-wrap gap-2">
                {colorOptions.map(color => (
                  <button
                    key={color.value}
                    onClick={() => setCraftColor(color.value)}
                    className={cn(
                        "size-8 rounded-full border-2",
                        color.value,
                        craftColor === color.value ? 'border-ring' : 'border-transparent'
                    )}
                    aria-label={`Couleur ${color.label}`}
                  />
                ))}
              </div>
            </div>
          </div>
          <DialogFooter>
            <DialogClose asChild><Button variant="ghost">Annuler</Button></DialogClose>
            <Button onClick={handleSaveCraft}>Sauvegarder</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}
