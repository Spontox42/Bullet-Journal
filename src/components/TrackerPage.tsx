"use client";

import React, { useState, useMemo, useRef, useEffect } from 'react';
import { usePathname } from 'next/navigation';
import { format, startOfMonth, endOfMonth, eachDayOfInterval, getDay, isSameDay, addMonths, subMonths, getDaysInMonth, startOfWeek, endOfWeek, eachWeekOfInterval, startOfYear, endOfYear, eachMonthOfInterval, addWeeks, subWeeks, addYears } from 'date-fns';
import { fr } from 'date-fns/locale';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Popover, PopoverContent, PopoverTrigger } from '@/components/ui/popover';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription, DialogClose } from '@/components/ui/dialog';
import { Textarea } from '@/components/ui/textarea';
import { ChevronLeft, ChevronRight, CheckCircle2 } from 'lucide-react';
import { cn } from '@/lib/utils';
import { AnimatePresence, motion } from 'framer-motion';
import { PumpkinIcon } from './PumpkinIcon';
import { MapleIcon } from './MapleIcon';
import { SnowflakeIcon } from './SnowflakeIcon';
import { MittenIcon } from './MittenIcon';
import { HeartIcon } from './HeartIcon';
import { ShamrockIcon } from './ShamrockIcon';
import { UmbrellaIcon } from './UmbrellaIcon';
import { BeeIcon } from './BeeIcon';
import { FlowerIcon } from './FlowerIcon';
import { SunIcon } from './SunIcon';
import { PalmTreeIcon } from './PalmTreeIcon';
import { BookIcon } from './BookIcon';
import { Separator } from './ui/separator';
import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from './ui/tooltip';
import { ScrollArea } from './ui/scroll-area';


type TrackerType = 'mood' | 'binary' | 'text';
type DisplayMode = 'month' | 'week' | 'year';
type TrackerData = { [date: string]: string | boolean };

const moodOptions = [
    { value: 'heureux', color: '#22c55e' }, // green-500
    { value: 'joyeux', color: '#86efac' }, // green-300
    { value: 'neutre', color: '#a3a3a3' }, // neutral-400
    { value: 'triste', color: '#93c5fd' }, // blue-300
    { value: 'déprimé', color: '#312e81' }, // indigo-900
];

const monthIcons: { [key: number]: React.FC<any> } = {
    1: MittenIcon,
    2: HeartIcon,
    3: ShamrockIcon,
    4: UmbrellaIcon,
    5: BeeIcon,
    6: FlowerIcon,
    7: SunIcon,
    8: PalmTreeIcon,
    9: BookIcon,
    10: PumpkinIcon,
    11: MapleIcon,
    12: SnowflakeIcon,
};

const getLocalStorageKey = (type: TrackerType, pathname: string) => `trackerPage_${type}_${pathname.replace(/\//g, '_')}`;


export function TrackerPage({ title: defaultTitle, icon, type, displayMode = 'month' }: { title: string; icon: React.ReactNode; type: TrackerType, displayMode?: DisplayMode }) {
  const [currentDate, setCurrentDate] = useState(new Date());
  const [data, setData] = useState<TrackerData>({});
  const [notesData, setNotesData] = useState<{ [date: string]: string }>({});
  const [selectedDay, setSelectedDay] = useState<Date | null>(null);
  const [isDialogOpen, setIsDialogOpen] = useState(false);
  const [dialogText, setDialogText] = useState("");
  const [title, setTitle] = useState(defaultTitle);
  const pathname = usePathname();
  const [hydrated, setHydrated] = useState(false);

  const storageKey = getLocalStorageKey(type, pathname);
  const notesStorageKey = storageKey + '_notes';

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
      const storedData = localStorage.getItem(storageKey);
      if (storedData) {
        setData(JSON.parse(storedData));
      }
      if (type === 'mood') {
        const storedNotes = localStorage.getItem(notesStorageKey);
        if (storedNotes) {
          setNotesData(JSON.parse(storedNotes));
        }
      }
    } catch (error) {
      console.error("Could not read from localStorage", error);
      setTitle(defaultTitle);
    }
    setHydrated(true);
  }, [pathname, defaultTitle, storageKey, type, notesStorageKey]);

  useEffect(() => {
    if (hydrated) {
        try {
            localStorage.setItem(storageKey, JSON.stringify(data));
            if (type === 'mood') {
              localStorage.setItem(notesStorageKey, JSON.stringify(notesData));
            }
        } catch (error) {
            console.error("Failed to save to localStorage", error);
        }
    }
  }, [data, notesData, hydrated, storageKey, type, notesStorageKey]);
  
  const currentMonth = useMemo(() => currentDate.getMonth() + 1, [currentDate]);
  const CustomIconForMonth = monthIcons[currentMonth];

  const firstDayOfView = useMemo(() => {
    if (displayMode === 'week') return startOfWeek(currentDate, { weekStartsOn: 1 });
    if (displayMode === 'year') return startOfYear(currentDate);
    return startOfMonth(currentDate);
  }, [currentDate, displayMode]);

  const lastDayOfView = useMemo(() => {
    if (displayMode === 'week') return endOfWeek(currentDate, { weekStartsOn: 1 });
    if (displayMode === 'year') return endOfYear(currentDate);
    return endOfMonth(currentDate);
  }, [currentDate, displayMode]);
  
  const weekDays = ['Lun', 'Mar', 'Mer', 'Jeu', 'Ven', 'Sam', 'Dim'];

  const handleDataChange = (day: Date, value: string | boolean) => {
    const dayKey = format(day, 'yyyy-MM-dd');
    const currentData = data[dayKey];

    if(currentData === value && type !== 'text') { // Allow unchecking for mood/binary
        const newData = { ...data };
        delete newData[dayKey];
        setData(newData);
    } else {
        setData(prev => ({ ...prev, [dayKey]: value }));
    }
  };
  
  const handleNoteChange = (day: Date, note: string) => {
    const dayKey = format(day, 'yyyy-MM-dd');
    setNotesData(prev => {
        const newNotes = { ...prev };
        if (note.trim()) {
            newNotes[dayKey] = note.trim();
        } else {
            delete newNotes[dayKey];
        }
        return newNotes;
    });
  };

  const openTextDialog = (day: Date) => {
    setSelectedDay(day);
    const dayKey = format(day, 'yyyy-MM-dd');
    setDialogText((data[dayKey] as string) || '');
    setIsDialogOpen(true);
  }

  const handleTextSave = () => {
    if (selectedDay) {
        handleDataChange(selectedDay, dialogText);
    }
    setIsDialogOpen(false);
    setSelectedDay(null);
  }

  const DayCell = ({ day }: { day: Date }) => {
    const dayKey = format(day, 'yyyy-MM-dd');
    const value = data[dayKey];
    const note = type === 'mood' ? notesData[dayKey] : undefined;
    let content = <span className="text-lg">{format(day, 'd')}</span>;

    const isToday = isSameDay(day, new Date());

    if (type === 'mood') {
        const mood = moodOptions.find(m => m.value === value);
        const fillColor = mood ? mood.color : 'transparent';
        
        if (CustomIconForMonth) {
             const cellContent = (
                <motion.button
                    whileHover={{ scale: 1.05 }}
                    whileTap={{ scale: 0.95 }}
                    className="relative w-full h-full flex items-center justify-center cursor-pointer focus:outline-none"
                    aria-label={`Choisir l'humeur pour le ${format(day, 'd')}`}
                >
                    <CustomIconForMonth 
                        className={cn(
                            "w-full h-auto",
                            currentMonth === 11 && 'transform -translate-y-1' // Special case for MapleIcon
                        )}
                        fillColor={fillColor}
                    />
                    <span
                        className="absolute top-1 left-1 h-5 w-5 flex items-center justify-center rounded-full bg-white/70 text-xs font-bold pointer-events-none text-black"
                    >
                        {format(day, 'd')}
                    </span>
                    {note && <div className="absolute bottom-1 right-1 w-1.5 h-1.5 rounded-full bg-black/70" />}
                </motion.button>
             );

             return (
                <Popover>
                    <TooltipProvider>
                        <Tooltip>
                            <TooltipTrigger asChild>
                                <PopoverTrigger asChild>
                                    {cellContent}
                                </PopoverTrigger>
                            </TooltipTrigger>
                            {note && (
                                <TooltipContent>
                                    <p>{note}</p>
                                </TooltipContent>
                            )}
                        </Tooltip>
                    </TooltipProvider>
                    <PopoverContent className="w-auto p-0">
                        <div className="flex flex-col gap-1 p-2">
                            {moodOptions.map(mood => (
                                <Button key={mood.value} variant={value === mood.value ? 'secondary' : 'ghost'} className="justify-start gap-2" onClick={() => handleDataChange(day, mood.value)}>
                                    <div className="size-4 rounded-full" style={{ backgroundColor: mood.color }} />
                                    <span className="capitalize">{mood.value}</span>
                                </Button>
                            ))}
                            <Separator className="my-1" />
                            <Textarea 
                                placeholder="Ajouter une note..."
                                defaultValue={note || ''}
                                onBlur={(e) => handleNoteChange(day, e.target.value)}
                                className="text-sm"
                                rows={3}
                            />
                        </div>
                    </PopoverContent>
                </Popover>
            );
        }
        
        if (mood) {
            content = <div className="size-8 rounded-full" style={{ backgroundColor: mood.color }} />;
        }

        return (
            <Popover>
                <TooltipProvider>
                        <Tooltip>
                        <TooltipTrigger asChild>
                            <PopoverTrigger asChild>
                                <motion.div
                                    whileHover={{ scale: 1.05 }}
                                    whileTap={{ scale: 0.95 }}
                                    className={cn(
                                    "aspect-square flex items-center justify-center rounded-lg cursor-pointer transition-colors hover:bg-muted relative",
                                    hydrated && isToday && "border-2 border-primary",
                                    value && 'bg-primary/20'
                                    )}
                                >
                                    {content}
                                    {note && <div className="absolute bottom-1 right-1 w-1.5 h-1.5 rounded-full bg-black/70" />}
                                </motion.div>
                            </PopoverTrigger>
                        </TooltipTrigger>
                        {note && (
                            <TooltipContent>
                                <p>{note}</p>
                            </TooltipContent>
                        )}
                    </Tooltip>
                </TooltipProvider>
                <PopoverContent className="w-auto p-2">
                    <div className="flex flex-col gap-1">
                        {moodOptions.map(moodOption => (
                             <Button key={moodOption.value} variant={value === moodOption.value ? 'secondary' : 'ghost'} className="justify-start gap-2" onClick={() => handleDataChange(day, moodOption.value)}>
                                <div className="size-4 rounded-full" style={{ backgroundColor: moodOption.color }} />
                                <span className="capitalize">{moodOption.value}</span>
                            </Button>
                        ))}
                         <Separator className="my-1" />
                         <Textarea 
                            placeholder="Ajouter une note..."
                            defaultValue={note || ''}
                            onBlur={(e) => handleNoteChange(day, e.target.value)}
                            className="text-sm"
                            rows={3}
                        />
                    </div>
                </PopoverContent>
            </Popover>
        )
    }
    
    if (type === 'binary' && value) {
        content = <CheckCircle2 className="text-primary size-7" />
    } else if (type === 'text') {
        content = (
          <div className="relative w-full h-full p-2 flex flex-col items-start text-left">
            <span className={cn("font-bold text-lg", value ? "text-primary-foreground" : "text-foreground")}>{format(day, 'd')}</span>
            {value && (
                <p className="text-base text-primary-foreground mt-1 whitespace-pre-wrap break-words overflow-hidden">
                    {value as string}
                </p>
            )}
          </div>
        )
    }

    if (type === 'text') {
        return (
             <motion.div
                whileHover={{ scale: 1.02 }}
                whileTap={{ scale: 0.98 }}
                onClick={() => openTextDialog(day)}
                className={cn(
                  "aspect-[4/5] flex rounded-lg cursor-pointer transition-colors hover:bg-muted border",
                  hydrated && isToday && "border-2 border-primary",
                  value ? 'bg-primary/80' : 'bg-card'
                )}
            >
                {content}
            </motion.div>
        )
    }

    return (
        <motion.div
            whileHover={{ scale: 1.05 }}
            whileTap={{ scale: 0.95 }}
            onClick={() => handleDataChange(day, !value)}
            className={cn(
            "aspect-square flex items-center justify-center rounded-lg cursor-pointer transition-colors hover:bg-muted",
            hydrated && isToday && "border-2 border-primary",
            value && 'bg-primary/20'
            )}
        >
            {content}
        </motion.div>
    )
  }

  const MonthlyCalendar = ({ monthDate }: { monthDate: Date }) => {
    const firstDayOfMonth = startOfMonth(monthDate);
    const lastDayOfMonth = endOfMonth(monthDate);
    const daysInMonth = eachDayOfInterval({ start: firstDayOfMonth, end: lastDayOfMonth });
    const startingDayIndex = getDay(firstDayOfMonth) === 0 ? 6 : getDay(firstDayOfMonth) - 1;

    return (
      <Card className="bg-card/80 backdrop-blur-sm">
        <CardHeader>
          <CardTitle className="font-headline tracking-wide text-center">{format(monthDate, 'MMMM', { locale: fr })}</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-7 gap-2 text-center font-medium text-muted-foreground text-sm">
            {weekDays.map(day => <div key={day}>{day}</div>)}
          </div>
          <div className="grid grid-cols-7 gap-2 mt-2">
            {Array.from({ length: startingDayIndex }).map((_, i) => <div key={`empty-${i}`} />)}
            {daysInMonth.map(day => (
              <motion.div key={day.toString()} initial={{ opacity: 0, scale: 0.8 }} animate={{ opacity: 1, scale: 1 }} transition={{ duration: 0.2 }}>
                <DayCell day={day} />
              </motion.div>
            ))}
          </div>
        </CardContent>
      </Card>
    );
  };
  
  const CalendarView = () => {
    if (displayMode === 'year') {
      const months = eachMonthOfInterval({ start: firstDayOfView, end: lastDayOfView });
      return (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
          {months.map(month => <MonthlyCalendar key={format(month, 'yyyy-MM')} monthDate={month} />)}
        </div>
      )
    }

    const daysInView = eachDayOfInterval({ start: firstDayOfView, end: lastDayOfView });
    const startingDayIndex = getDay(firstDayOfView) === 0 ? 6 : getDay(firstDayOfView) - 1;
    
    const gridGap = CustomIconForMonth && type === 'mood' ? 'gap-0' : 'gap-4';

    return (
        <Card className="bg-card/80 backdrop-blur-sm">
        <CardHeader className="flex flex-row items-center justify-between">
            <CardTitle className="font-headline tracking-wide">{
              displayMode === 'month' ? format(currentDate, 'MMMM yyyy', { locale: fr }) : 
              `${format(firstDayOfView, 'd MMMM', { locale: fr })} - ${format(lastDayOfView, 'd MMMM yyyy', { locale: fr })}`
            }</CardTitle>
        </CardHeader>
        <CardContent>
            <div className={`grid grid-cols-7 text-center font-medium text-muted-foreground text-sm ${gridGap}`}>
            {weekDays.map(day => <div key={day}>{day}</div>)}
            </div>
            <div className={`grid grid-cols-7 mt-4 ${gridGap}`}>
                {displayMode === 'month' && Array.from({ length: startingDayIndex }).map((_, i) => <div key={`empty-${i}`} />)}
                <AnimatePresence>
                {daysInView.map(day => (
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

  const navigate = (direction: 'prev' | 'next') => {
    const amount = direction === 'prev' ? -1 : 1;
    if (displayMode === 'month') setCurrentDate(addMonths(currentDate, amount));
    if (displayMode === 'week') setCurrentDate(addWeeks(currentDate, amount));
    if (displayMode === 'year') setCurrentDate(addYears(currentDate, amount));
  }

  const MoodLegend = () => {
    if (type !== 'mood') return null;
    return (
        <div className="flex flex-wrap items-center justify-center gap-x-6 gap-y-2 mb-4 p-4 rounded-lg bg-card/80 backdrop-blur-sm">
            {moodOptions.map(mood => (
                <div key={mood.value} className="flex items-center gap-2">
                    <div className="size-4 rounded-sm" style={{ backgroundColor: mood.color }} />
                    <span className="text-sm capitalize text-muted-foreground">{mood.value}</span>
                </div>
            ))}
        </div>
    )
  }

  const NotesRecap = () => {
    const notesForView = useMemo(() => {
        const daysInView = eachDayOfInterval({ start: firstDayOfView, end: lastDayOfView });
        return daysInView.map(day => {
            const dayKey = format(day, 'yyyy-MM-dd');
            const moodValue = data[dayKey];
            const mood = moodOptions.find(m => m.value === moodValue);
            return {
                date: day,
                note: notesData[dayKey],
                color: mood?.color
            }
        }).filter(item => item.note).sort((a,b) => a.date.getTime() - b.date.getTime());
    }, [firstDayOfView, lastDayOfView, notesData, data]);

    if (notesForView.length === 0) {
        return null;
    }

    return (
        <Card className="bg-card/80 backdrop-blur-sm">
            <CardHeader>
                <CardTitle>Récapitulatif des notes</CardTitle>
                <CardDescription>
                    {displayMode === 'year' ? `Notes de l'année ${format(currentDate, 'yyyy', { locale: fr })}` :
                     displayMode === 'month' ? `Notes du mois de ${format(currentDate, 'MMMM yyyy', { locale: fr })}` :
                     `Notes de la semaine du ${format(firstDayOfView, 'd MMM', { locale: fr })} au ${format(lastDayOfView, 'd MMM', { locale: fr })}`
                    }
                </CardDescription>
            </CardHeader>
            <CardContent>
                <ScrollArea className="h-72">
                    <div className="space-y-4 pr-4">
                        {notesForView.map(({ date, note, color }) => (
                            <div key={date.toISOString()}>
                                <p className="font-semibold" style={{ color: color }}>{format(date, 'd MMMM yyyy', { locale: fr })}</p>
                                <p className="text-muted-foreground whitespace-pre-wrap">{note}</p>
                            </div>
                        ))}
                    </div>
                </ScrollArea>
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
              {displayMode === 'year' ? format(currentDate, 'yyyy', { locale: fr }) :
               displayMode === 'month' ? format(currentDate, 'MMMM yyyy', { locale: fr }) :
               `${format(firstDayOfView, 'd MMM', { locale: fr })} - ${format(lastDayOfView, 'd MMM yyyy', { locale: fr })}`
              }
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
      
      <MoodLegend />
      <CalendarView />
      {type === 'mood' && <NotesRecap />}

      <Dialog open={isDialogOpen} onOpenChange={setIsDialogOpen}>
        <DialogContent>
            <DialogHeader>
                <DialogTitle>Modifier l'entrée pour le {selectedDay && format(selectedDay, 'd MMMM yyyy', { locale: fr })}</DialogTitle>
                <DialogDescription>
                    Ajoutez ou modifiez vos notes pour ce jour.
                </DialogDescription>
            </DialogHeader>
            <Textarea 
                value={dialogText}
                onChange={(e) => setDialogText(e.target.value)}
                rows={5}
                placeholder="Écrivez quelque chose..."
            />
            <div className="flex justify-end gap-2">
                <DialogClose asChild>
                    <Button variant="ghost">Annuler</Button>
                </DialogClose>
                <Button onClick={handleTextSave}>Sauvegarder</Button>
            </div>
        </DialogContent>
      </Dialog>
    </div>
  );
}
