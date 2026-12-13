
"use client";

import { BarChart3, ChevronLeft, ChevronRight, Sparkles, Sun, Moon } from 'lucide-react';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { ChartContainer } from '@/components/ui/chart';
import { Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, BarChart as RechartsBarChart, Legend } from 'recharts';
import { useState, useEffect, useMemo } from 'react';
import { format, startOfYear, endOfYear, addYears, subYears, eachMonthOfInterval, getDaysInMonth } from 'date-fns';
import { fr } from 'date-fns/locale';
import { Button } from '@/components/ui/button';

type SkinCareData = { [date: string]: { morning?: boolean; evening?: boolean } };

const getSkinCareTrackerStorageKey = () => 'skinCareTracker_data';

export default function SkinCareGraphiquesPage() {
    const [skinCareData, setSkinCareData] = useState<any[]>([]);
    const [currentDate, setCurrentDate] = useState(new Date());
    const [hydrated, setHydrated] = useState(false);

    const firstDayOfYear = useMemo(() => startOfYear(currentDate), [currentDate]);
    const lastDayOfYear = useMemo(() => endOfYear(currentDate), [currentDate]);

    useEffect(() => {
        try {
            const savedData = localStorage.getItem(getSkinCareTrackerStorageKey());
            const parsedData: SkinCareData = savedData ? JSON.parse(savedData) : {};
            const monthsInYear = eachMonthOfInterval({ start: firstDayOfYear, end: lastDayOfYear });

            const chartData = monthsInYear.map(month => {
                const monthKey = format(month, 'yyyy-MM');
                const morningCount = Object.keys(parsedData).filter(date => date.startsWith(monthKey) && parsedData[date].morning).length;
                const eveningCount = Object.keys(parsedData).filter(date => date.startsWith(monthKey) && parsedData[date].evening).length;
                const totalDays = getDaysInMonth(month);

                return {
                    month: format(month, 'MMM', { locale: fr }),
                    totalDays: totalDays,
                    morning: morningCount > 0 ? morningCount : null,
                    evening: eveningCount > 0 ? eveningCount : null,
                };
            });
            setSkinCareData(chartData);
            
        } catch (error) {
            console.error("Failed to load skin care data", error);
            setSkinCareData([]);
        }
        setHydrated(true);
    }, [currentDate, firstDayOfYear, lastDayOfYear]);

    const navigateYear = (direction: 'prev' | 'next') => {
        setCurrentDate(current => direction === 'prev' ? subYears(current, 1) : addYears(current, 1));
    }

    const chartConfig = {
      morning: {
        label: "Matin",
        color: "hsl(var(--chart-1))",
        icon: Sun,
      },
      evening: {
        label: "Soir",
        color: "hsl(var(--chart-2))",
        icon: Moon,
      },
    };
    
    const hasData = useMemo(() => skinCareData.some(d => d.morning || d.evening), [skinCareData]);

    if (!hydrated) {
        return (
            <div className="space-y-8">
                <header>
                    <h1 className="text-4xl font-bold font-headline tracking-tight flex items-center gap-3">
                        <BarChart3 className="text-primary" /> Graphiques
                    </h1>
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
                <Sparkles className="text-primary" /> Graphiques Skin Care
            </h1>
            <p className="text-muted-foreground mt-2 capitalize">
                Année {format(currentDate, 'yyyy', { locale: fr })}
            </p>
        </div>
         <div className="flex gap-2 mt-4 md:mt-0">
            <Button variant="outline" size="icon" onClick={() => navigateYear('prev')}>
                <ChevronLeft />
            </Button>
            <Button variant="outline" size="icon" onClick={() => navigateYear('next')}>
                <ChevronRight />
            </Button>
        </div>
      </header>
      
      <Card>
          <CardHeader>
              <CardTitle className="flex items-center gap-2">Fréquence des routines</CardTitle>
              <CardDescription>Nombre de routines matin et soir effectuées chaque mois.</CardDescription>
          </CardHeader>
          <CardContent>
              {hasData ? (
                  <ChartContainer config={chartConfig} className="min-h-[400px] w-full">
                      <RechartsBarChart data={skinCareData} margin={{ top: 20, right: 20, left: -10, bottom: 5 }}>
                          <CartesianGrid strokeDasharray="3 3" />
                          <XAxis 
                            dataKey="month"
                            tickFormatter={(value, index) => {
                                const item = skinCareData[index];
                                return item ? `${value} (${item.totalDays})` : value;
                            }}
                          />
                          <YAxis />
                          <Tooltip
                              cursor={{fill: 'hsl(var(--muted))'}}
                              content={({ active, payload }) => {
                                  if (active && payload && payload.length) {
                                      const totalDays = payload[0].payload.totalDays;
                                      return (
                                        <div className="rounded-lg border bg-background p-2.5 shadow-sm">
                                            <div className="grid grid-cols-2 gap-2">
                                                <div className="flex flex-col">
                                                    <span className="text-[0.70rem] uppercase text-muted-foreground">
                                                        Matin
                                                    </span>
                                                    <span className="font-bold text-foreground">
                                                        {payload.find(p => p.dataKey === 'morning')?.value || 0} / {totalDays}
                                                    </span>
                                                </div>
                                                <div className="flex flex-col">
                                                    <span className="text-[0.70rem] uppercase text-muted-foreground">
                                                        Soir
                                                    </span>
                                                    <span className="font-bold text-foreground">
                                                         {payload.find(p => p.dataKey === 'evening')?.value || 0} / {totalDays}
                                                    </span>
                                                </div>
                                            </div>
                                        </div>
                                      );
                                  }
                                  return null;
                              }}
                          />
                          <Legend />
                          <Bar 
                              dataKey="morning" 
                              name="Matin" 
                              fill={chartConfig.morning.color}
                              radius={[4, 4, 0, 0]}
                          />
                          <Bar 
                              dataKey="evening" 
                              name="Soir" 
                              fill={chartConfig.evening.color}
                              radius={[4, 4, 0, 0]}
                          />
                      </RechartsBarChart>
                  </ChartContainer>
              ) : (
                  <div className="text-center py-12 text-muted-foreground min-h-[400px] flex flex-col justify-center">
                      <p>Aucune donnée de skin care à afficher pour cette année.</p>
                      <p>Remplissez votre tracker pour voir le graphique apparaître ici.</p>
                  </div>
              )}
          </CardContent>
      </Card>
    </div>
  );
}
