
"use client";

import React, { useState, useEffect, useMemo } from 'react';
import { Cake, Plus, Trash2 } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { AnimatePresence, motion } from 'framer-motion';
import { cn } from '@/lib/utils';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter, DialogClose } from '@/components/ui/dialog';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { ScrollArea } from '@/components/ui/scroll-area';
import { format, parse } from 'date-fns';
import { fr, enUS } from 'date-fns/locale';
import { useLanguage } from '@/components/LanguageProvider';

type Birthday = {
  id: string;
  day: string;
  name: string;
};

type BirthdayData = {
  [month: string]: Birthday[];
};

const getLocalStorageKey = () => 'birthdayCircle_data_v2';

const monthsConfig = [
  { name: 'Janvier', name_en: 'January', short: 'JAN.' }, { name: 'Février', name_en: 'February', short: 'FEV.' }, { name: 'Mars', name_en: 'March', short: 'MARS' },
  { name: 'Avril', name_en: 'April', short: 'AVR.' }, { name: 'Mai', name_en: 'May', short: 'MAI' }, { name: 'Juin', name_en: 'June', short: 'JUIN' },
  { name: 'Juillet', name_en: 'July', short: 'JUIL.' }, { name: 'Août', name_en: 'August', short: 'AOUT' }, { name: 'Septembre', name_en: 'September', short: 'SEPT.' },
  { name: 'Octobre', name_en: 'October', short: 'OCT.' }, { name: 'Novembre', name_en: 'November', short: 'NOV.' }, { name: 'Décembre', name_en: 'December', short: 'DEC.' }
];

const monthColors = [
  '#C7CEEA', '#D8A7D8', '#99D1C2', '#B4E2A8', '#F9EAA0', '#F7D08A',
  '#F5B080', '#F29178', '#E96B6B', '#D38AA7', '#A79AB8', '#8A9DBE'
];

export default function AnniversairesPage() {
  const { t, language } = useLanguage();
  const locale = language === 'fr' ? fr : enUS;

  const [data, setData] = useState<BirthdayData>({});
  const [hydrated, setHydrated] = useState(false);
  const [editingMonth, setEditingMonth] = useState<string | null>(null);
  const [day, setDay] = useState('');
  const [name, setName] = useState('');

  const months = useMemo(() => monthsConfig.map(m => language === 'fr' ? m.name : m.name_en), [language]);

  useEffect(() => {
    try {
      const savedData = localStorage.getItem(getLocalStorageKey());
      if (savedData) {
        setData(JSON.parse(savedData));
      }
    } catch (error) { console.error("Failed to load birthdays", error); }
    setHydrated(true);
  }, []);

  useEffect(() => {
    if (hydrated) {
      try {
        localStorage.setItem(getLocalStorageKey(), JSON.stringify(data));
      } catch (error) { console.error("Failed to save birthdays", error); }
    }
  }, [data, hydrated]);

  const handleOpenDialog = (month: string) => {
      setEditingMonth(month);
      setDay('');
      setName('');
  }

  const handleAddBirthday = () => {
    if (editingMonth && day.trim() && name.trim()) {
      const newBirthday: Birthday = { id: Date.now().toString(), day, name };
      setData(prev => ({
        ...prev,
        [editingMonth]: [...(prev[editingMonth] || []), newBirthday].sort((a, b) => parseInt(a.day) - parseInt(b.day))
      }));
      setEditingMonth(null);
    }
  };

  const handleRemoveBirthday = (month: string, id: string) => {
    setData(prev => {
        const monthBirthdays = prev[month].filter(b => b.id !== id);
        const newData = { ...prev };
        if (monthBirthdays.length === 0) {
            delete newData[month];
        } else {
            newData[month] = monthBirthdays;
        }
        return newData;
    });
  };
  
  const birthdaysByMonthForRecap = useMemo(() => {
    return months.reduce((acc, monthName) => {
        if (data[monthName] && data[monthName].length > 0) {
            try {
              const monthDate = parse(monthName, 'MMMM', new Date(), { locale });
              if (isNaN(monthDate.getTime())) {
                console.error(`Failed to parse birthday month "${monthName}"`);
                return acc;
              }
              const formattedMonth = format(monthDate, 'MMMM yyyy', { locale });
              acc[formattedMonth] = data[monthName].map(b => ({...b, date: parse(`${b.day} ${monthName} 2024`, 'd MMMM yyyy', new Date(), {locale})}));
            } catch (error) {
              console.error(`Failed to process birthdays for month "${monthName}"`, error);
            }
        }
        return acc;
    }, {} as Record<string, (Birthday & {date: Date})[]>);
  }, [data, months, locale]);

  if (!hydrated) {
    return null; // or a loading skeleton
  }

  return (
    <div className="space-y-8">
      <header>
        <h1 className="text-4xl font-bold font-headline tracking-tight flex items-center gap-3">
          <Cake className="text-primary" /> {t('pages.birthdays.title')}
        </h1>
        <p className="text-muted-foreground mt-2">
          {t('pages.birthdays.description')}
        </p>
      </header>
      
      <div className="grid grid-cols-1 items-center gap-12 py-8">
        
        {/* Center Circle */}
        <div className="relative aspect-square max-w-[700px] mx-auto w-full">
            <svg className="absolute inset-0 w-full h-full" viewBox="0 0 100 100">
                <circle cx="50" cy="50" r="30" fill="none" stroke="hsl(var(--foreground))" strokeWidth="0.5" />
                {months.map((month, i) => {
                    const angleRad = (i * 30 - 90) * (Math.PI / 180);
                    const birthdays = data[month] || [];
                    return birthdays.map((b, bIndex) => {
                        const lineLength = 42 + (bIndex * 12);
                        const x1 = 50 + 34 * Math.cos(angleRad);
                        const y1 = 50 + 34 * Math.sin(angleRad);
                        const x2 = 50 + lineLength * Math.cos(angleRad);
                        const y2 = 50 + lineLength * Math.sin(angleRad);
                        return <line key={b.id} x1={x1} y1={y1} x2={x2} y2={y2} stroke="hsl(var(--muted-foreground))" strokeWidth="0.5" />
                    })
                })}
            </svg>
            <div className="absolute inset-0 rounded-full flex items-center justify-center pointer-events-none">
                <span className="text-3xl font-headline tracking-wider">{t('pages.birthdays.centerText')}</span>
            </div>
            {months.map((month, i) => {
                const angle = (i * 30) - 90; // -90 to start Jan at the top
                const hasBirthday = (data[month] || []).length > 0;
                
                // Month label
                const monthX = 50 + 34 * Math.cos(angle * Math.PI / 180);
                const monthY = 50 + 34 * Math.sin(angle * Math.PI / 180);

                // Birthday labels
                const birthdays = data[month] || [];

                return (
                    <React.Fragment key={month}>
                        <motion.div
                            whileHover={{ scale: 1.1 }}
                            whileTap={{ scale: 0.95 }}
                            className="absolute w-24 h-12 flex items-center justify-center cursor-pointer transition-all"
                            style={{
                                left: `calc(${monthX}% - 3rem)`,
                                top: `calc(${monthY}% - 1.5rem)`,
                                backgroundColor: monthColors[i],
                            }}
                            onClick={() => handleOpenDialog(month)}
                        >
                            <span className={cn("text-xl text-black", hasBirthday && 'font-bold')}>{monthsConfig[i].short}</span>
                        </motion.div>

                        {birthdays.map((b, bIndex) => {
                             const itemDistance = 45 + (bIndex * 12);
                             const itemX = 50 + itemDistance * Math.cos(angle * Math.PI / 180);
                             const itemY = 50 + itemDistance * Math.sin(angle * Math.PI / 180);
                             return (
                                <div
                                    key={b.id}
                                    className="absolute p-2 rounded-lg text-2xl bg-background/80"
                                     style={{
                                        left: `calc(${itemX}%)`,
                                        top: `calc(${itemY}%)`,
                                        transform: 'translate(-50%, -50%)'
                                    }}
                                >
                                    <span className="font-bold">{b.day}</span> - {b.name}
                                </div>
                             )
                        })}
                    </React.Fragment>
                )
            })}
        </div>

        <Card className="bg-card/80 backdrop-blur-sm h-full">
            <CardHeader>
                <CardTitle className="font-headline tracking-wide">{t('pages.birthdays.recap')}</CardTitle>
            </CardHeader>
            <CardContent>
                <ScrollArea className="h-[400px]">
                    <div className="space-y-4 pr-4">
                        {Object.entries(birthdaysByMonthForRecap).map(([month, birthdays]) => (
                            <div key={month}>
                                <h3 className="font-headline tracking-wide text-lg capitalize mb-2">{month}</h3>
                                <ul className="space-y-2">
                                <AnimatePresence>
                                {birthdays.map((b) => (
                                    <motion.li 
                                        key={b.id}
                                        layout
                                        initial={{ opacity: 0, y: -10 }}
                                        animate={{ opacity: 1, y: 0 }}
                                        exit={{ opacity: 0, x: -20 }}
                                        className="flex items-center justify-between p-2 rounded-lg bg-background group"
                                    >
                                        <div>
                                            <span className="font-semibold">{b.name}</span>
                                            <span className="text-sm text-muted-foreground ml-2">le {b.day}</span>
                                        </div>
                                        <Button variant="ghost" size="icon" className="size-6 opacity-0 group-hover:opacity-100" onClick={() => handleRemoveBirthday(month.split(' ')[0], b.id)}>
                                            <Trash2 className="size-3 text-destructive" />
                                        </Button>
                                    </motion.li>
                                ))}
                                </AnimatePresence>
                                </ul>
                            </div>
                        ))}
                         {Object.keys(birthdaysByMonthForRecap).length === 0 && (
                            <p className="text-muted-foreground text-center pt-8">
                                {t('pages.birthdays.noBirthdays')}
                            </p>
                        )}
                    </div>
                </ScrollArea>
            </CardContent>
        </Card>
      </div>
      
      <Dialog open={!!editingMonth} onOpenChange={(isOpen) => !isOpen && setEditingMonth(null)}>
        <DialogContent>
            <DialogHeader>
                <DialogTitle>{t('pages.birthdays.addIn', { month: editingMonth })}</DialogTitle>
            </DialogHeader>
             <div className="grid grid-cols-3 gap-4 py-4" onKeyDown={(e) => e.key === 'Enter' && handleAddBirthday()}>
                <Input placeholder={t('pages.birthdays.dayPlaceholder')} value={day} onChange={e => setDay(e.target.value)} className="col-span-1" />
                <Input placeholder={t('pages.birthdays.namePlaceholder')} value={name} onChange={e => setName(e.target.value)} className="col-span-2" />
            </div>
            <DialogFooter>
                 <DialogClose asChild>
                    <Button variant="ghost">{t('common.cancel')}</Button>
                </DialogClose>
                <Button onClick={handleAddBirthday}>
                    <Plus className="mr-2 size-4" /> {t('common.add')}
                </Button>
            </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}

    