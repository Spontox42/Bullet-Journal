
"use client";

import { BarChart3, ChevronLeft, ChevronRight, Pencil } from 'lucide-react';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { ChartContainer } from '@/components/ui/chart';
import { Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, BarChart as RechartsBarChart, Legend } from 'recharts';
import { useState, useEffect, useMemo } from 'react';
import { format, startOfYear, endOfYear, addYears, subYears, eachMonthOfInterval } from 'date-fns';
import { fr } from 'date-fns/locale';
import { Button } from '@/components/ui/button';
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

const getCraftsStorageKey = () => 'craftActivityTracker_v1_crafts';
const getLogStorageKey = () => 'craftActivityTracker_v1_log';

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


export default function ActiviteManuelleGraphiquesPage() {
    const { t } = useLanguage();
    const [chartData, setChartData] = useState<any[]>([]);
    const [crafts, setCrafts] = useState<Craft[]>([]);
    const [currentDate, setCurrentDate] = useState(new Date());
    const [hydrated, setHydrated] = useState(false);

    const firstDayOfYear = useMemo(() => startOfYear(currentDate), [currentDate]);
    const lastDayOfYear = useMemo(() => endOfYear(currentDate), [currentDate]);

    useEffect(() => {
        try {
            const storedCrafts = localStorage.getItem(getCraftsStorageKey());
            const activeCrafts: Craft[] = storedCrafts ? JSON.parse(storedCrafts) : [];
            setCrafts(activeCrafts);
            
            const storedLog = localStorage.getItem(getLogStorageKey());
            const log: CraftLog = storedLog ? JSON.parse(storedLog) : {};
            const monthsInYear = eachMonthOfInterval({ start: firstDayOfYear, end: lastDayOfYear });

            const data = monthsInYear.map(month => {
                const monthKey = format(month, 'yyyy-MM');
                const monthData: { [key: string]: any } = {
                    month: format(month, 'MMM', { locale: fr }),
                };

                activeCrafts.forEach(craft => {
                    monthData[craft.id] = 0;
                });
                
                for (const dateKey in log) {
                    if (dateKey.startsWith(monthKey)) {
                        const dayLog = log[dateKey];
                        dayLog.forEach(entry => {
                            if(monthData[entry.activityId] !== undefined) {
                                monthData[entry.activityId] += parseDurationToHours(entry.duration);
                            }
                        });
                    }
                }
                
                activeCrafts.forEach(craft => {
                     if (monthData[craft.id] > 0) {
                        monthData[craft.id] = parseFloat(monthData[craft.id].toFixed(2));
                     } else {
                        monthData[craft.id] = null;
                     }
                });

                return monthData;
            });
            
            setChartData(data);
            
        } catch (error) {
            console.error("Failed to load craft activity data", error);
            setChartData([]);
        }
        setHydrated(true);
    }, [currentDate, firstDayOfYear, lastDayOfYear]);
    
    const chartConfig = useMemo(() => {
      const config: { [key: string]: any } = {};
      crafts.forEach((craft, index) => {
        config[craft.id] = {
          label: craft.name,
          color: `hsl(var(--chart-${(index % 5) + 1}))`
        };
      });
      return config;
    }, [crafts]);
    
    const hasData = useMemo(() => chartData.some(d => crafts.some(c => d[c.id] > 0)), [chartData, crafts]);

    const navigateYear = (direction: 'prev' | 'next') => {
        setCurrentDate(current => direction === 'prev' ? subYears(current, 1) : addYears(current, 1));
    }
    
    if (!hydrated) {
        return (
            <div className="space-y-8">
                <header>
                    <h1 className="text-4xl font-bold font-headline tracking-tight flex items-center gap-3">
                        <BarChart3 className="text-primary" /> Graphiques Activité Manuelle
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
                <Pencil className="text-primary" /> Graphiques Activité Manuelle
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
              <CardTitle className="flex items-center gap-2">Temps passé par activité (en heures)</CardTitle>
              <CardDescription>Visualisez le temps consacré à chaque activité manuelle mois par mois.</CardDescription>
          </CardHeader>
          <CardContent>
              {hasData ? (
                  <ChartContainer config={chartConfig} className="min-h-[400px] w-full">
                      <RechartsBarChart data={chartData} layout="vertical" margin={{ top: 5, right: 20, left: 10, bottom: 5 }}>
                          <CartesianGrid strokeDasharray="3 3" />
                          <XAxis type="number" tickFormatter={(value) => `${value}h`} />
                          <YAxis type="category" dataKey="month" width={80} />
                           <Tooltip
                              cursor={{fill: 'hsl(var(--muted))'}}
                              content={({ active, payload }) => {
                                  if (active && payload && payload.length) {
                                      const totalForMonth = payload.reduce((sum, item) => sum + (item.value as number || 0), 0);
                                      return (
                                        <div className="rounded-lg border bg-background p-2.5 shadow-sm text-sm space-y-1">
                                            <p className="font-bold mb-2">{payload[0].payload.month} {format(currentDate, 'yyyy')}</p>
                                            {payload.map(item => {
                                                const craftId = item.dataKey as string;
                                                const craftConfig = chartConfig[craftId];
                                                if (!craftConfig || !item.value) return null;
                                                return (
                                                    <div key={item.dataKey} className="flex justify-between items-center gap-4">
                                                        <div className="flex items-center gap-2">
                                                            <div style={{backgroundColor: craftConfig.color}} className="size-2.5 rounded-sm"/>
                                                            <span>{craftConfig.label}:</span>
                                                        </div>
                                                        <span className="font-medium">{(item.value as number).toFixed(2)}h</span>
                                                    </div>
                                                );
                                            }).reverse()}
                                            <hr className="my-1 border-border" />
                                            <div className="flex justify-between font-bold">
                                                <span>Total:</span>
                                                <span>{totalForMonth.toFixed(2)}h</span>
                                            </div>
                                        </div>
                                      );
                                  }
                                  return null;
                              }}
                          />
                          <Legend />
                           {crafts.map(craft => (
                               <Bar
                                   key={craft.id}
                                   dataKey={craft.id}
                                   stackId="a"
                                   name={craft.name}
                                   fill={chartConfig[craft.id]?.color}
                               />
                           ))}
                      </RechartsBarChart>
                  </ChartContainer>
              ) : (
                  <div className="text-center py-12 text-muted-foreground min-h-[400px] flex flex-col justify-center">
                      <p>Aucune donnée d'activité manuelle à afficher pour cette année.</p>
                      <p>Remplissez votre tracker pour voir le graphique apparaître ici.</p>
                  </div>
              )}
          </CardContent>
      </Card>
    </div>
  );
}
