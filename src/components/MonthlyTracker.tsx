
"use client";

import { useState, useMemo, useRef, useEffect } from 'react';
import { usePathname } from 'next/navigation';
import { format, startOfMonth, endOfMonth, eachDayOfInterval, getDay, isSameDay, addMonths, subMonths } from 'date-fns';
import { fr } from 'date-fns/locale';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Textarea } from '@/components/ui/textarea';
import { ChevronLeft, ChevronRight } from 'lucide-react';
import { cn } from '@/lib/utils';
import { AnimatePresence, motion } from 'framer-motion';

type TrackerData = { [date: string]: string };

interface MonthlyTrackerProps {
  title: string;
  icon: React.ReactNode;
  cellSize?: 'small' | 'large';
  data?: TrackerData;
  onDataChange?: (data: TrackerData) => void;
  displayMonths?: number;
}

const getLocalStorageKey = (pathname: string) => `monthlyTracker_${pathname.replace(/\//g, '_')}`;

export function MonthlyTracker({ title, icon, cellSize = 'large', data: externalData, onDataChange, displayMonths = 1 }: MonthlyTrackerProps) {
  const [currentDate, setCurrentDate] = useState(new Date());
  const [internalData, setInternalData] = useState<TrackerData>({});
  const [editingDay, setEditingDay] = useState<Date | null>(null);
  const [hydrated, setHydrated] = useState(false);
  const pathname = usePathname();

  const isControlled = externalData !== undefined && onDataChange !== undefined;
  const data = isControlled ? externalData : internalData;
  const setData = isControlled && onDataChange ? onDataChange : setInternalData;

  const storageKey = getLocalStorageKey(pathname);

  useEffect(() => {
    if (!isControlled) {
        try {
            const savedData = localStorage.getItem(storageKey);
            if (savedData) {
                setData(JSON.parse(savedData));
            }
        } catch (error) {
            console.error("Failed to load from localStorage", error);
        }
    }
    setHydrated(true);
  }, [isControlled, storageKey, setData]);

  useEffect(() => {
    if (hydrated && !isControlled) {
        try {
            localStorage.setItem(storageKey, JSON.stringify(data));
        } catch (error) {
            console.error("Failed to save to localStorage", error);
        }
    }
  }, [data, hydrated, isControlled, storageKey]);

  const handleDataChange = (day: Date, value: string) => {
    const dayKey = format(day, 'yyyy-MM-dd');
    const newData = { ...data };
    if (value.trim() === '') {
        delete newData[dayKey];
    } else {
        newData[dayKey] = value;
    }
    setData(newData);
  };

  const DayCell = ({ day }: { day: Date }) => {
    const dayKey = format(day, 'yyyy-MM-dd');
    const value = data[dayKey] || '';
    const isEditing = editingDay ? isSameDay(day, editingDay) : false;
    const textareaRef = useRef<HTMLTextAreaElement>(null);

    useEffect(() => {
        if (isEditing && textareaRef.current) {
            textareaRef.current.focus();
            textareaRef.current.value = value;
        }
    }, [isEditing, value]);

    const handleBlur = (e: React.FocusEvent<HTMLTextAreaElement>) => {
        handleDataChange(day, e.target.value);
        setEditingDay(null);
    }

    return (
        <motion.div
            whileHover={{ scale: 1.02 }}
            onClick={() => !isEditing && setEditingDay(day)}
            onDoubleClick={() => setEditingDay(day)}
            className={cn(
              "aspect-square flex rounded-lg cursor-pointer transition-colors hover:bg-muted border p-2 flex-col items-start text-left relative",
              cellSize === 'large' ? 'min-h-[120px]' : 'min-h-[60px]',
              hydrated && isSameDay(day, new Date()) && "border-2 border-primary",
              value ? 'bg-primary/80' : 'bg-card'
            )}
        >
            <span className={cn("font-bold mb-1", value ? "text-primary-foreground" : "text-foreground", cellSize === 'large' ? 'text-lg' : 'text-sm')}>{format(day, 'd')}</span>
            
            {isEditing ? (
                 <Textarea 
                    ref={textareaRef}
                    defaultValue={value}
                    onBlur={handleBlur}
                    onKeyDown={(e) => {
                        if (e.key === 'Enter' && !e.shiftKey) {
                            (e.target as HTMLTextAreaElement).blur();
                        } else if (e.key === 'Escape') {
                           setEditingDay(null);
                        }
                    }}
                    className="absolute inset-0 w-full h-full p-2 pt-8 text-sm bg-background/80 text-foreground resize-none"
                    placeholder="Écrivez ici..."
                />
            ) : (
                value && (
                    <p className={cn("whitespace-pre-wrap break-words overflow-hidden", value ? "text-primary-foreground" : "text-foreground", cellSize === 'large' ? 'text-sm' : 'text-xs')}>
                        {value}
                    </p>
                )
            )}
        </motion.div>
    )
  }
  
  const SingleMonthView = ({ monthDate }: { monthDate: Date }) => {
    const firstDayOfMonth = useMemo(() => startOfMonth(monthDate), [monthDate]);
    const lastDayOfMonth = useMemo(() => endOfMonth(monthDate), [monthDate]);
    const daysInMonth = useMemo(() => eachDayOfInterval({ start: firstDayOfMonth, end: lastDayOfMonth }), [firstDayOfMonth, lastDayOfMonth]);
    const startingDayIndex = useMemo(() => (getDay(firstDayOfMonth) === 0 ? 6 : getDay(firstDayOfMonth) - 1), [firstDayOfMonth]);
    const weekDays = ['Lun', 'Mar', 'Mer', 'Jeu', 'Ven', 'Sam', 'Dim'];

    return (
        <Card className="bg-card/80 backdrop-blur-sm flex-1">
             <CardHeader>
                <CardTitle className="font-headline tracking-wide capitalize text-center text-lg">
                    {format(monthDate, 'MMMM yyyy', { locale: fr })}
                </CardTitle>
            </CardHeader>
            <CardContent className="p-2 sm:p-4">
                <div className="grid grid-cols-7 gap-1 text-center font-medium text-muted-foreground text-xs sm:text-sm">
                {weekDays.map(day => <div key={day}>{day}</div>)}
                </div>
                <div className="grid grid-cols-7 gap-1 sm:gap-2 mt-2">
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

  const navigate = (direction: 'prev' | 'next') => {
    setEditingDay(null);
    const monthsToNavigate = direction === 'prev' ? -displayMonths : displayMonths;
    setCurrentDate(addMonths(currentDate, monthsToNavigate));
  }

  const monthsToDisplay = useMemo(() => {
    return Array.from({ length: displayMonths }).map((_, i) => addMonths(currentDate, i));
  }, [currentDate, displayMonths]);
  
  const headerDateString = useMemo(() => {
      if (displayMonths === 1) {
          return format(currentDate, 'MMMM yyyy', { locale: fr });
      }
      const firstMonth = format(monthsToDisplay[0], 'MMMM', { locale: fr });
      const lastMonth = format(monthsToDisplay[monthsToDisplay.length - 1], 'MMMM', { locale: fr });
      const year = format(currentDate, 'yyyy', { locale: fr });
      return `${firstMonth} - ${lastMonth} ${year}`;
  }, [currentDate, monthsToDisplay, displayMonths])


  return (
    <div className="space-y-8">
       <header className="flex flex-col md:flex-row md:items-center md:justify-between">
          <div>
            <h1 className="text-4xl font-bold font-headline tracking-tight flex items-center gap-3">
                {icon} {title}
            </h1>
            <p className="text-muted-foreground mt-2 capitalize">
               {headerDateString}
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
      
      <div className="flex flex-col sm:flex-row gap-4">
        {monthsToDisplay.map((month, index) => (
          <SingleMonthView key={index} monthDate={month} />
        ))}
      </div>
    </div>
  );
}
