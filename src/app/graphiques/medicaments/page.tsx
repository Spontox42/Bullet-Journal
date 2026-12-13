
"use client";

import { BarChart3, ChevronLeft, ChevronRight, Pill } from 'lucide-react';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { ChartContainer } from '@/components/ui/chart';
import { Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, BarChart as RechartsBarChart, Legend, LabelList } from 'recharts';
import { useState, useEffect, useMemo } from 'react';
import { format, startOfYear, endOfYear, addYears, subYears, eachMonthOfInterval, getDaysInMonth, addDays } from 'date-fns';
import { fr } from 'date-fns/locale';
import { Button } from '@/components/ui/button';
import { cn } from '@/lib/utils';

type TimeOfDay = 'morning' | 'noon' | 'evening' | 'bedtime';

const timeOfDayLabels: Record<TimeOfDay, string> = {
  morning: 'Matin',
  noon: 'Midi',
  evening: 'Soir',
  bedtime: 'Couché'
};

interface Medication {
  id: string;
  name: string;
  dose: string;
  times: TimeOfDay[];
  color?: string;
}

interface MedicationLog {
  [weekStartDate: string]: {
    [medicationId: string]: {
      [dayIndex: number]: {
        [key in TimeOfDay]?: boolean;
      };
    }
  }
}

const getLogStorageKey = () => 'medicationTracker_v2_log';
const getMedicationsStorageKey = () => 'medicationTracker_v2_medications';

export default function MedicamentsGraphiquesPage() {
    const [chartData, setChartData] = useState<any[]>([]);
    const [medications, setMedications] = useState<Medication[]>([]);
    const [currentDate, setCurrentDate] = useState(new Date());
    const [hydrated, setHydrated] = useState(false);

    const firstDayOfYear = useMemo(() => startOfYear(currentDate), [currentDate]);
    const lastDayOfYear = useMemo(() => endOfYear(currentDate), [currentDate]);

    useEffect(() => {
        try {
            const storedMeds = localStorage.getItem(getMedicationsStorageKey());
            const activeMedications: Medication[] = storedMeds ? JSON.parse(storedMeds) : [];
            setMedications(activeMedications);
            
            const storedLog = localStorage.getItem(getLogStorageKey());
            const log: MedicationLog = storedLog ? JSON.parse(storedLog) : {};
            const monthsInYear = eachMonthOfInterval({ start: firstDayOfYear, end: lastDayOfYear });

            const data = monthsInYear.map(month => {
                const monthKey = format(month, 'yyyy-MM');
                const daysInCurrentMonth = getDaysInMonth(month);
                const monthData: { [key: string]: any } = {
                    month: format(month, 'MMM', { locale: fr }),
                    daysInMonth: daysInCurrentMonth,
                };

                activeMedications.forEach(med => {
                  let totalProgrammed = 0;
                  let totalCompleted = 0;
                  const completedByTime: Record<TimeOfDay, number> = { morning: 0, noon: 0, evening: 0, bedtime: 0 };
                  const programmedByTime: Record<TimeOfDay, number> = { morning: 0, noon: 0, evening: 0, bedtime: 0 };

                  for (const weekKey in log) {
                      const weekMedLog = log[weekKey]?.[med.id];
                      if (weekMedLog) {
                          Object.keys(weekMedLog).forEach(dayIndexStr => {
                              const dayIndex = parseInt(dayIndexStr, 10);
                              const dayDate = addDays(new Date(weekKey), dayIndex);
                              if (format(dayDate, 'yyyy-MM') === monthKey) {
                                  const dayLog = weekMedLog[dayIndex];
                                  med.times.forEach(time => {
                                      programmedByTime[time]++;
                                      if (dayLog[time]) {
                                          completedByTime[time]++;
                                      }
                                  });
                              }
                          });
                      }
                  }
                  
                  if (Object.values(programmedByTime).every(v => v === 0)) {
                      med.times.forEach(time => {
                          programmedByTime[time] = daysInCurrentMonth;
                      });
                  }

                  totalProgrammed = Object.values(programmedByTime).reduce((a, b) => a + b, 0);
                  totalCompleted = Object.values(completedByTime).reduce((a, b) => a + b, 0);
                  
                  monthData[med.id] = totalCompleted > 0 ? totalCompleted : null;
                  monthData[`${med.id}-programmed`] = totalProgrammed;
                  monthData[`${med.id}-completed`] = totalCompleted;
                  monthData[`${med.id}-byTime`] = { completed: completedByTime, programmed: programmedByTime };
                });
                
                return monthData;
            });
            
            setChartData(data);
            
        } catch (error) {
            console.error("Failed to load medication data", error);
            setChartData([]);
        }
        setHydrated(true);
    }, [currentDate, firstDayOfYear, lastDayOfYear]);
    
    const chartConfig = useMemo(() => {
      const config: { [key: string]: any } = {};
      medications.forEach((med, index) => {
        config[med.id] = {
          label: med.name,
          color: med.color ? `var(--color-${med.id})` : `hsl(var(--chart-${(index % 5) + 1}))`
        };
      });
      return config;
    }, [medications]);

    const navigateYear = (direction: 'prev' | 'next') => {
        setCurrentDate(current => direction === 'prev' ? subYears(current, 1) : addYears(current, 1));
    }
    
    const hasData = useMemo(() => chartData.some(d => medications.some(m => d[m.id] > 0)), [chartData, medications]);

    if (!hydrated) {
        return (
            <div className="space-y-8">
                <header>
                    <h1 className="text-4xl font-bold font-headline tracking-tight flex items-center gap-3">
                        <Pill className="text-primary" /> Graphiques Médicaments
                    </h1>
                </header>
                <div className="text-center py-12 text-muted-foreground">Chargement des données...</div>
            </div>
        );
    }
    
     const CustomLabel = (props: any) => {
        const { x, y, width, index, dataKey } = props;
        
        const itemData = chartData[index];
        if (!itemData) return null;
        
        const completed = itemData[`${dataKey}-completed`];
        const programmed = itemData[`${dataKey}-programmed`];

        if (programmed > 0 && completed > 0) {
            return (
                <text x={x + width / 2} y={y} fill="#666" textAnchor="middle" dy={-6} fontSize={12} fontWeight="bold">
                    {`${completed}/${programmed}`}
                </text>
            );
        }
        return null;
    };

  return (
    <div className="space-y-8">
      <header className="flex flex-col md:flex-row md:items-center md:justify-between">
        <div>
            <h1 className="text-4xl font-bold font-headline tracking-tight flex items-center gap-3">
                <Pill className="text-primary" /> Graphiques Médicaments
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
              <CardTitle className="flex items-center gap-2">Fréquence des prises par mois</CardTitle>
              <CardDescription>Nombre total de médicaments pris, répartis par type de médicament.</CardDescription>
          </CardHeader>
          <CardContent>
              {hasData ? (
                  <ChartContainer config={chartConfig} className="min-h-[400px] w-full">
                      <style>
                          {medications.map(med => med.color ? `[data-chart] { --color-${med.id}: ${med.color.split(' ')[0]}; }` : '').join('\n')}
                      </style>
                      <RechartsBarChart data={chartData} margin={{ top: 30, right: 20, left: -10, bottom: 5 }}>
                          <CartesianGrid strokeDasharray="3 3" />
                          <XAxis dataKey="month" />
                          <YAxis allowDecimals={false} />
                           <Tooltip
                              cursor={{fill: 'hsl(var(--muted))'}}
                              content={({ active, payload }) => {
                                  if (active && payload && payload.length) {
                                      return (
                                        <div className="rounded-lg border bg-background p-2.5 shadow-sm text-sm space-y-2">
                                            {payload.map(item => {
                                                const medId = item.dataKey as string;
                                                if (!medId) return null;

                                                const medConfig = chartConfig[medId];
                                                const byTimeData = item.payload[`${medId}-byTime`];
                                                const daysInMonth = item.payload.daysInMonth;
                                                if (!byTimeData) return null;

                                                const totalCompleted = item.payload[`${medId}-completed`];
                                                
                                                return (
                                                    <div key={item.dataKey}>
                                                        <div className="flex items-center gap-2 font-bold mb-1">
                                                            <div style={{backgroundColor: medConfig?.color}} className="size-2.5 rounded-sm"/>
                                                            <span>{medConfig?.label || item.name}</span>
                                                        </div>
                                                        <div className="pl-4 space-y-0.5">
                                                            {Object.entries(byTimeData.completed).map(([time, count]) => {
                                                                const programmedCount = byTimeData.programmed[time as TimeOfDay];
                                                                if (programmedCount > 0) {
                                                                    return (
                                                                        <div key={time} className="flex justify-between gap-4">
                                                                            <span className="text-muted-foreground">{timeOfDayLabels[time as TimeOfDay]}:</span>
                                                                            <span className="font-medium">{count as number}/{programmedCount}</span>
                                                                        </div>
                                                                    )
                                                                }
                                                                return null;
                                                            })}
                                                            <hr className="my-1 border-border" />
                                                            <div className="flex justify-between font-bold">
                                                                <span>Total:</span>
                                                                <span>{totalCompleted}/{daysInMonth}</span>
                                                            </div>
                                                        </div>
                                                    </div>
                                                );
                                            })}
                                        </div>
                                      );
                                  }
                                  return null;
                              }}
                          />
                          <Legend />
                           {medications.map(med => (
                               <Bar
                                   key={med.id}
                                   dataKey={med.id}
                                   name={med.name}
                                   fill={chartConfig[med.id]?.color}
                                   radius={[4, 4, 0, 0]}
                               >
                                  <LabelList dataKey={med.id} content={<CustomLabel />} />
                               </Bar>
                           ))}
                      </RechartsBarChart>
                  </ChartContainer>
              ) : (
                  <div className="text-center py-12 text-muted-foreground min-h-[400px] flex flex-col justify-center">
                      <p>Aucune prise de médicament à afficher pour cette année.</p>
                      <p>Remplissez votre tracker de médicaments pour voir le graphique apparaître ici.</p>
                  </div>
              )}
          </CardContent>
      </Card>
    </div>
  );
}

