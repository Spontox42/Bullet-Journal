
"use client";

import { useState, useMemo, useEffect } from 'react';
import { format, parse } from 'date-fns';
import { fr } from 'date-fns/locale';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { ScrollArea } from '@/components/ui/scroll-area';
import { AnimatePresence, motion } from 'framer-motion';
import { MonthlyTracker } from './MonthlyTracker';

type TrackerData = { [date: string]: string };

const getLocalStorageKey = () => 'birthdayTracker_data';

export function BirthdayTracker({ title, icon }: { title: string; icon: React.ReactNode; }) {
  const [data, setData] = useState<TrackerData>({});
  const [hydrated, setHydrated] = useState(false);

  useEffect(() => {
    try {
      const savedData = localStorage.getItem(getLocalStorageKey());
      if (savedData) {
        setData(JSON.parse(savedData));
      }
    } catch (error) {
      console.error("Failed to load birthdays from localStorage", error);
    }
    setHydrated(true);
  }, []);

  useEffect(() => {
    if (hydrated) {
      try {
        localStorage.setItem(getLocalStorageKey(), JSON.stringify(data));
      } catch (error) {
        console.error("Failed to save birthdays to localStorage", error);
      }
    }
  }, [data, hydrated]);


  const sortedBirthdays = useMemo(() => {
    return Object.entries(data)
      .reduce<{ date: Date; name: string }[]>((acc, [dateKey, name]) => {
        try {
          const parsedDate = parse(dateKey, 'yyyy-MM-dd', new Date());
          if (isNaN(parsedDate.getTime())) {
            console.error(`Invalid birthday date key "${dateKey}"`);
            return acc;
          }
          acc.push({ date: parsedDate, name });
        } catch (error) {
          console.error(`Failed to parse birthday date key "${dateKey}"`, error);
        }
        return acc;
      }, [])
      .sort((a, b) => a.date.getTime() - b.date.getTime());
  }, [data]);
  
  const birthdaysByMonth = useMemo(() => {
    return sortedBirthdays.reduce((acc, birthday) => {
        const month = format(birthday.date, 'MMMM yyyy', { locale: fr });
        if (!acc[month]) {
            acc[month] = [];
        }
        acc[month].push(birthday);
        return acc;
    }, {} as Record<string, {date: Date, name: string}[]>);
  }, [sortedBirthdays]);

  return (
    <div className="flex flex-col gap-8">
      <div>
        <MonthlyTracker 
          title={title} 
          icon={icon} 
          cellSize="small"
          data={data}
          onDataChange={setData}
          displayMonths={2}
        />
      </div>
      <div>
        <Card className="bg-card/80 backdrop-blur-sm h-full">
            <CardHeader>
                <CardTitle className="font-headline tracking-wide">Récapitulatif</CardTitle>
            </CardHeader>
            <CardContent>
                <ScrollArea className="h-[400px]">
                    <div className="space-y-4 pr-4">
                        {Object.entries(birthdaysByMonth).map(([month, birthdays]) => (
                            <div key={month}>
                                <h3 className="font-headline tracking-wide text-lg capitalize mb-2">{month}</h3>
                                <ul className="space-y-2">
                                <AnimatePresence>
                                {birthdays.map(({ date, name }) => (
                                    <motion.li 
                                        key={name + date}
                                        layout
                                        initial={{ opacity: 0, y: -10 }}
                                        animate={{ opacity: 1, y: 0 }}
                                        exit={{ opacity: 0, x: -20 }}
                                        className="flex items-center justify-between p-2 rounded-lg bg-background"
                                    >
                                        <span className="font-semibold">{name}</span>
                                        <span className="text-sm text-muted-foreground">{format(date, 'd', { locale: fr })}</span>
                                    </motion.li>
                                ))}
                                </AnimatePresence>
                                </ul>
                            </div>
                        ))}
                         {sortedBirthdays.length === 0 && (
                            <p className="text-muted-foreground text-center pt-8">
                                Aucun anniversaire renseigné pour le moment.
                            </p>
                        )}
                    </div>
                </ScrollArea>
            </CardContent>
        </Card>
      </div>
    </div>
  );
}
