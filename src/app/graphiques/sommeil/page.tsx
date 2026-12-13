
"use client";

import { BarChart3, BarChart, ChevronLeft, ChevronRight, Moon, Sigma, Target } from 'lucide-react';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { ChartContainer } from '@/components/ui/chart';
import { Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, BarChart as RechartsBarChart, LabelList, Cell } from 'recharts';
import { useState, useEffect, useMemo } from 'react';
import { format, startOfMonth, endOfMonth, addMonths, subMonths, eachDayOfInterval } from 'date-fns';
import { fr } from 'date-fns/locale';
import { Button } from '@/components/ui/button';

type SleepInterval = [number, number];
type SleepData = { [date: string]: SleepInterval[] };

const getSleepTrackerStorageKey = (base: string) => `sleepTracker_${base}`;

export default function SommeilGraphiquesPage() {
    const [sleepData, setSleepData] = useState<any[]>([]);
    const [currentDate, setCurrentDate] = useState(new Date());
    const [sleepGoal, setSleepGoal] = useState<number | undefined>(8);
    const [hydrated, setHydrated] = useState(false);

    const firstDayOfMonth = useMemo(() => startOfMonth(currentDate), [currentDate]);
    const lastDayOfMonth = useMemo(() => endOfMonth(currentDate), [currentDate]);

    useEffect(() => {
        try {
            const savedData = localStorage.getItem(getSleepTrackerStorageKey('data'));
            const parsedData: SleepData = savedData ? JSON.parse(savedData) : {};
            const daysInMonth = eachDayOfInterval({ start: firstDayOfMonth, end: lastDayOfMonth });
            
            const storedGoal = localStorage.getItem(getSleepTrackerStorageKey('goal'));
            const goal = storedGoal ? parseFloat(storedGoal) : undefined;
            setSleepGoal(goal);

            const chartData = daysInMonth.map(day => {
                const dateKey = format(day, 'yyyy-MM-dd');
                const intervals = parsedData[dateKey] || [];
                const totalDuration = intervals.reduce((total, interval) => total + (interval[1] - interval[0]), 0);
                
                return {
                    date: format(day, 'eee d', { locale: fr }),
                    duration: totalDuration > 0 ? parseFloat(totalDuration.toFixed(1)) : null,
                    isGoalMet: goal !== undefined && totalDuration >= goal
                };
            });
            setSleepData(chartData);
            
        } catch (error) {
            console.error("Failed to load sleep data", error);
            setSleepData([]);
        }
        setHydrated(true);
    }, [currentDate, firstDayOfMonth, lastDayOfMonth]);

    const { totalSleep, averageSleep } = useMemo(() => {
        const validSleepDays = sleepData.filter(d => d.duration !== null && d.duration > 0);
        const total = validSleepDays.reduce((acc, day) => acc + (day.duration || 0), 0);
        const average = validSleepDays.length > 0 ? total / validSleepDays.length : 0;
        return { totalSleep: total, averageSleep: average };
    }, [sleepData]);

    const navigateMonth = (direction: 'prev' | 'next') => {
        setCurrentDate(current => direction === 'prev' ? subMonths(current, 1) : addMonths(current, 1));
    }

    const chartConfig = {
      duration: {
        label: "Durée",
        color: "hsl(var(--chart-1))",
      },
       goalMet: {
        label: "Objectif Atteint",
        color: "hsl(142.1, 76.2%, 42.2%)", // green-600
      }
    };
    
    const formatLabel = (value: number) => {
        if (value === 0) return '';
        const hours = Math.floor(value);
        const minutes = Math.round((value - hours) * 60);
        if (minutes === 0) return `${hours}h`;
        return `${hours}h${minutes.toString().padStart(2, '0')}`;
    }

    const hasData = useMemo(() => sleepData.some(d => d.duration !== null), [sleepData]);

    if (!hydrated) {
        return (
            <div className="space-y-8">
                <header>
                    <h1 className="text-4xl font-bold font-headline tracking-tight flex items-center gap-3">
                        <BarChart3 className="text-primary" /> Graphiques
                    </h1>
                    <p className="text-muted-foreground mt-2">
                        Visualisez vos données de suivi.
                    </p>
                </header>
                <div className="text-center py-12 text-muted-foreground">Chargement des données...</div>
            </div>
        );
    }

  return (
    <div className="space-y-8">
      <header className="flex flex-col md:flex-row md:items-center md:justify-between">
        <div>
            <h1 className="text-4xl font-bold font-headline tracking-tight flex items-center gap-3">
                <BarChart3 className="text-primary" /> Graphiques du Sommeil
            </h1>
            <p className="text-muted-foreground mt-2 capitalize">
                {format(currentDate, 'MMMM yyyy', { locale: fr })}
            </p>
        </div>
         <div className="flex gap-2 mt-4 md:mt-0">
            <Button variant="outline" size="icon" onClick={() => navigateMonth('prev')}>
                <ChevronLeft />
            </Button>
            <Button variant="outline" size="icon" onClick={() => navigateMonth('next')}>
                <ChevronRight />
            </Button>
        </div>
      </header>
      
      <Card>
          <CardHeader>
              <CardTitle className="flex items-center gap-2"><BarChart />Durée du sommeil</CardTitle>
              <CardDescription>Votre temps de sommeil (en heures) au fil du mois.</CardDescription>
          </CardHeader>
          <CardContent>
              {hasData ? (
                  <ChartContainer config={chartConfig} className="min-h-[400px] w-full">
                      <RechartsBarChart data={sleepData} margin={{ top: 20, right: 20, left: 0, bottom: 20 }}>
                          <CartesianGrid strokeDasharray="3 3" />
                          <XAxis dataKey="date" interval={0} tick={{ fontSize: 12, angle: -45, textAnchor: 'end' }} />
                          <YAxis 
                              domain={[0, 'dataMax + 1']}
                              tickFormatter={(value) => `${value}h`}
                          />
                          <Tooltip
                              cursor={{fill: 'hsl(var(--muted))'}}
                              content={({ active, payload, label }) => {
                                  if (active && payload && payload.length && payload[0].payload.duration !== null) {
                                      const duration = payload[0].payload.duration;
                                      const hours = Math.floor(duration);
                                      const minutes = Math.round((duration - hours) * 60);
                                      return (
                                      <div className="rounded-lg border bg-background p-2.5 shadow-sm">
                                          <div className="grid grid-cols-2 gap-2">
                                              <div className="flex flex-col">
                                                  <span className="text-[0.70rem] uppercase text-muted-foreground">
                                                      {label}
                                                  </span>
                                                  <span className="font-bold text-foreground">
                                                      {hours}h {minutes > 0 ? `${minutes.toString().padStart(2, '0')}min` : ''}
                                                  </span>
                                              </div>
                                          </div>
                                      </div>
                                      );
                                  }
                                  return null;
                              }}
                          />
                          <Bar 
                              dataKey="duration" 
                              name="Durée" 
                              radius={[4, 4, 0, 0]}
                          >
                             <LabelList dataKey="duration" position="top" formatter={formatLabel} />
                             {sleepData.map((entry, index) => (
                                <Cell key={`cell-${index}`} fill={entry.isGoalMet ? chartConfig.goalMet.color : chartConfig.duration.color} />
                            ))}
                          </Bar>
                      </RechartsBarChart>
                  </ChartContainer>
              ) : (
                  <div className="text-center py-12 text-muted-foreground min-h-[400px] flex flex-col justify-center">
                      <p>Aucune donnée de sommeil à afficher pour ce mois.</p>
                      <p>Remplissez votre tracker de sommeil pour voir le graphique apparaître ici.</p>
                  </div>
              )}
          </CardContent>
      </Card>
        
      {hasData && (
        <Card>
            <CardHeader>
                <CardTitle>Récapitulatif du mois</CardTitle>
            </CardHeader>
            <CardContent className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="flex items-center gap-4 p-4 bg-muted/50 rounded-lg">
                    <Sigma className="size-8 text-primary" />
                    <div>
                        <p className="text-muted-foreground">Total de sommeil ce mois</p>
                        <p className="text-2xl font-bold">{formatLabel(totalSleep)}</p>
                    </div>
                </div>
                 <div className="flex items-center gap-4 p-4 bg-muted/50 rounded-lg">
                    <Target className="size-8 text-primary" />
                    <div>
                        <p className="text-muted-foreground">Moyenne par nuit</p>
                        <p className="text-2xl font-bold">{formatLabel(averageSleep)}</p>
                    </div>
                </div>
            </CardContent>
        </Card>
      )}
    </div>
  );
}

