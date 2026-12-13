"use client";

import { BarChart3, ChevronLeft, ChevronRight, Dumbbell, Target } from 'lucide-react';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { ChartContainer } from '@/components/ui/chart';
import { Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, BarChart as RechartsBarChart, Legend } from 'recharts';
import { useState, useEffect, useMemo } from 'react';
import { format, startOfMonth, endOfMonth, addMonths, subMonths, eachDayOfInterval, getWeeksInMonth, startOfWeek, endOfWeek, addWeeks, subWeeks, getDaysInMonth } from 'date-fns';
import { fr } from 'date-fns/locale';
import { Button } from '@/components/ui/button';
import { Progress } from '@/components/ui/progress';
import { cn } from '@/lib/utils';
import { useLanguage } from '@/components/LanguageProvider';


interface SportActivity {
  id: string;
  name: string;
  color?: string;
  specificDays?: string[];
  weeklyGoal?: number;
}

interface CompletionLog {
  [dateKey: string]: {
    [activityId: string]: boolean;
  };
}

const getActivitiesStorageKey = () => 'sportTracker_v3_activities';
const getCompletionLogStorageKey = () => 'sportTracker_v3_completionLog';

export default function SportGraphiquesPage() {
    const { t } = useLanguage();
    const [monthlyChartData, setMonthlyChartData] = useState<any[]>([]);
    const [weeklyChartData, setWeeklyChartData] = useState<any[]>([]);
    const [weeklyGoalsData, setWeeklyGoalsData] = useState<any[]>([]);
    const [currentMonthDate, setCurrentMonthDate] = useState(new Date());
    const [currentWeekDate, setCurrentWeekDate] = useState(new Date());
    const [hydrated, setHydrated] = useState(false);

    // Memoized dates for month
    const firstDayOfMonth = useMemo(() => startOfMonth(currentMonthDate), [currentMonthDate]);
    const lastDayOfMonth = useMemo(() => endOfMonth(currentMonthDate), [currentMonthDate]);
    const monthKey = useMemo(() => format(firstDayOfMonth, 'yyyy-MM'), [firstDayOfMonth]);

    // Memoized dates for week
    const firstDayOfWeek = useMemo(() => startOfWeek(currentWeekDate, { weekStartsOn: 1 }), [currentWeekDate]);
    const lastDayOfWeek = useMemo(() => endOfWeek(currentWeekDate, { weekStartsOn: 1 }), [currentWeekDate]);

    useEffect(() => {
        try {
            const storedActivities = localStorage.getItem(getActivitiesStorageKey());
            const activities: SportActivity[] = storedActivities ? JSON.parse(storedActivities) : [];
            
            const storedCompletionLog = localStorage.getItem(getCompletionLogStorageKey());
            const completionLog: CompletionLog = storedCompletionLog ? JSON.parse(storedCompletionLog) : {};

            const completedSessions: { activityId: string, date: string }[] = [];
            for (const dateKey in completionLog) {
                const dayLog = completionLog[dateKey];
                for (const activityId in dayLog) {
                    if (dayLog[activityId]) {
                        completedSessions.push({ activityId, date: dateKey });
                    }
                }
            }

            // Monthly Data
            const daysInMonth = getDaysInMonth(currentMonthDate);
            const weeksInMonth = getWeeksInMonth(currentMonthDate, { weekStartsOn: 1 });

            const monthData = activities.map(activity => {
                const completedThisMonth = completedSessions.filter(s => s.activityId === activity.id && s.date.startsWith(monthKey)).length;
                const totalProgrammed = daysInMonth;

                return {
                    name: activity.name,
                    programmed: totalProgrammed,
                    completed: completedThisMonth > 0 ? completedThisMonth : null,
                    weeklyGoal: activity.weeklyGoal,
                    monthlyGoal: activity.weeklyGoal ? activity.weeklyGoal * weeksInMonth : undefined,
                    completedCount: completedThisMonth,
                    color: activity.color
                }
            });
            setMonthlyChartData(monthData);

            // Weekly Data
            const daysInWeek = eachDayOfInterval({ start: firstDayOfWeek, end: lastDayOfWeek });
            const dayKeysThisWeek = daysInWeek.map(d => format(d, 'yyyy-MM-dd'));

            const flattenedWeekData = activities.map(act => {
                const completedCount = completedSessions.filter(s => s.activityId === act.id && dayKeysThisWeek.includes(s.date)).length;
                const programmedCount = 7;

                return {
                    name: act.name,
                    programmed: programmedCount,
                    completed: completedCount > 0 ? completedCount : null,
                }
            });
            setWeeklyChartData(flattenedWeekData);

            // Weekly Goals Data
            const goalsData = activities.map(act => {
              const completedCount = completedSessions.filter(s => s.activityId === act.id && dayKeysThisWeek.includes(s.date)).length;
              return {
                name: act.name,
                weeklyGoal: act.weeklyGoal,
                completedCount: completedCount,
                color: act.color,
              }
            });
            setWeeklyGoalsData(goalsData);
            
        } catch (error) {
            console.error("Failed to load sport data", error);
            setMonthlyChartData([]);
            setWeeklyChartData([]);
            setWeeklyGoalsData([]);
        }
        setHydrated(true);
    }, [currentMonthDate, monthKey, firstDayOfMonth, lastDayOfMonth, currentWeekDate, firstDayOfWeek, lastDayOfWeek]);

    const navigateMonth = (direction: 'prev' | 'next') => {
        setCurrentMonthDate(current => direction === 'prev' ? subMonths(current, 1) : addMonths(current, 1));
    }

    const navigateWeek = (direction: 'prev' | 'next') => {
        setCurrentWeekDate(current => direction === 'prev' ? subWeeks(current, 1) : addWeeks(current, 1));
    }
    
    const hasMonthlyData = useMemo(() => monthlyChartData.some(d => d.programmed || d.completed), [monthlyChartData]);
    const hasWeeklyData = useMemo(() => weeklyChartData.some(d => d.programmed || d.completed), [weeklyChartData]);
    
    const chartConfig = {
      programmed: {
        label: "Programmé",
        color: "hsl(var(--chart-1))",
      },
      completed: {
        label: "Complété",
        color: "hsl(var(--chart-2))",
      },
    };

    if (!hydrated) {
        return (
            <div className="space-y-8">
                <header>
                    <h1 className="text-4xl font-bold font-headline tracking-tight flex items-center gap-3">
                        <BarChart3 className="text-primary" /> Graphiques Sport
                    </h1>
                </header>
                <div className="text-center py-12 text-muted-foreground">Chargement des données...</div>
            </div>
        );
    }

  return (
    <div className="space-y-8">
      <header>
        <h1 className="text-4xl font-bold font-headline tracking-tight flex items-center gap-3">
            <Dumbbell className="text-primary" /> Graphiques Sport
        </h1>
        <p className="text-muted-foreground mt-2">Visualisez vos progrès et votre régularité.</p>
      </header>

      {/* Weekly Graph */}
      <Card>
          <CardHeader>
              <div className="flex flex-col md:flex-row md:items-center md:justify-between">
                <div>
                    <CardTitle className="flex items-center gap-2">Activité de la semaine</CardTitle>
                    <CardDescription className="capitalize">
                        Semaine du {format(firstDayOfWeek, 'd MMMM', { locale: fr })} au {format(lastDayOfWeek, 'd MMMM yyyy', { locale: fr })}
                    </CardDescription>
                </div>
                <div className="flex gap-2 mt-4 md:mt-0">
                    <Button variant="outline" size="icon" onClick={() => navigateWeek('prev')}>
                        <ChevronLeft />
                    </Button>
                    <Button variant="outline" size="icon" onClick={() => navigateWeek('next')}>
                        <ChevronRight />
                    </Button>
                </div>
              </div>
          </CardHeader>
          <CardContent>
              {hasWeeklyData ? (
                  <ChartContainer config={chartConfig} className="min-h-[300px] w-full">
                       <RechartsBarChart 
                        data={weeklyChartData} 
                        layout="vertical"
                        margin={{ top: 5, right: 30, left: 20, bottom: 5 }}
                      >
                          <CartesianGrid strokeDasharray="3 3" />
                          <XAxis type="number" allowDecimals={false} />
                          <YAxis type="category" dataKey="name" width={80} />
                          <Tooltip
                              cursor={{fill: 'hsl(var(--muted))'}}
                              content={({ active, payload, label }) => {
                                if (active && payload && payload.length) {
                                  return (
                                    <div className="rounded-lg border bg-background p-2.5 shadow-sm text-sm">
                                      <p className="font-bold mb-2">{label}</p>
                                      <div className="space-y-1">
                                          <p><span className="font-semibold" style={{color: 'hsl(var(--chart-1))'}}>Programmé:</span> {payload.find(p => p.dataKey === 'programmed')?.value || 0}</p>
                                          <p><span className="font-semibold" style={{color: 'hsl(var(--chart-2))'}}>Complété:</span> {payload.find(p => p.dataKey === 'completed')?.value || 0}</p>
                                      </div>
                                    </div>
                                  );
                                }
                                return null;
                              }}
                          />
                          <Legend />
                          <Bar dataKey="programmed" name="Programmé" radius={[0, 4, 4, 0]} fill="var(--color-programmed)" />
                          <Bar dataKey="completed" name="Complété" radius={[0, 4, 4, 0]} fill="var(--color-completed)" />
                      </RechartsBarChart>
                  </ChartContainer>
              ) : (
                  <div className="text-center py-12 text-muted-foreground min-h-[300px] flex flex-col justify-center">
                      <p>Aucune session programmée pour cette semaine.</p>
                  </div>
              )}
          </CardContent>
      </Card>

      <Card>
        <CardHeader>
            <CardTitle className="flex items-center gap-2"><Target />Objectifs de la semaine</CardTitle>
            <CardDescription>Suivi de vos objectifs hebdomadaires pour chaque activité.</CardDescription>
        </CardHeader>
        <CardContent className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {weeklyGoalsData.filter(d => d.weeklyGoal).map(item => (
                <div key={item.name} className={cn("p-4 rounded-lg space-y-2 border", item.color || "bg-muted/50")}>
                    <p className="font-semibold">{item.name}</p>
                    <Progress value={((item.completedCount || 0) / (item.weeklyGoal || 1)) * 100} className="h-2 [&>div]:bg-current" />
                    <p className="text-sm text-right">{item.completedCount || 0} / {item.weeklyGoal}</p>
                </div>
            ))}
            {weeklyGoalsData.filter(d => d.weeklyGoal).length === 0 && (
                <p className="text-muted-foreground text-center col-span-full py-4">Aucun objectif hebdomadaire défini pour vos activités.</p>
            )}
        </CardContent>
      </Card>
      
      {/* Monthly Graph */}
      <Card>
          <CardHeader>
              <div className="flex flex-col md:flex-row md:items-center md:justify-between">
                <div>
                    <CardTitle className="flex items-center gap-2">Activité du mois</CardTitle>
                    <CardDescription className="capitalize">
                        {format(currentMonthDate, 'MMMM yyyy', { locale: fr })}
                    </CardDescription>
                </div>
                <div className="flex gap-2 mt-4 md:mt-0">
                    <Button variant="outline" size="icon" onClick={() => navigateMonth('prev')}>
                        <ChevronLeft />
                    </Button>
                    <Button variant="outline" size="icon" onClick={() => navigateMonth('next')}>
                        <ChevronRight />
                    </Button>
                </div>
              </div>
          </CardHeader>
          <CardContent>
              {hasMonthlyData ? (
                  <ChartContainer config={chartConfig} className="min-h-[400px] w-full">
                      <RechartsBarChart 
                        data={monthlyChartData} 
                        layout="vertical"
                        margin={{ top: 5, right: 30, left: 20, bottom: 5 }}
                      >
                          <CartesianGrid strokeDasharray="3 3" />
                          <XAxis type="number" allowDecimals={false} />
                          <YAxis type="category" dataKey="name" width={80} />
                          <Tooltip
                              cursor={{fill: 'hsl(var(--muted))'}}
                              content={({ active, payload, label }) => {
                                if (active && payload && payload.length) {
                                  return (
                                    <div className="rounded-lg border bg-background p-2.5 shadow-sm text-sm">
                                      <p className="font-bold mb-2">{label}</p>
                                      <div className="space-y-1">
                                          <p><span className="font-semibold" style={{color: 'hsl(var(--chart-1))'}}>Programmé:</span> {payload.find(p => p.dataKey === 'programmed')?.value || 0}</p>
                                          <p><span className="font-semibold" style={{color: 'hsl(var(--chart-2))'}}>Complété:</span> {payload.find(p => p.dataKey === 'completed')?.value || 0}</p>
                                      </div>
                                    </div>
                                  );
                                }
                                return null;
                              }}
                          />
                          <Legend />
                          <Bar dataKey="programmed" name="Programmé" radius={[0, 4, 4, 0]} fill="var(--color-programmed)" />
                          <Bar dataKey="completed" name="Complété" radius={[0, 4, 4, 0]} fill="var(--color-completed)" />
                      </RechartsBarChart>
                  </ChartContainer>
              ) : (
                  <div className="text-center py-12 text-muted-foreground min-h-[400px] flex flex-col justify-center">
                      <p>Aucune session programmée à afficher pour ce mois.</p>
                      <p>Planifiez vos activités sportives pour voir le graphique apparaître ici.</p>
                  </div>
              )}
          </CardContent>
      </Card>
      
      <Card>
        <CardHeader>
            <CardTitle className="flex items-center gap-2"><Target />Objectifs du mois</CardTitle>
            <CardDescription>Suivi de vos objectifs mensuels pour chaque activité.</CardDescription>
        </CardHeader>
        <CardContent className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {monthlyChartData.filter(d => d.monthlyGoal).map(item => (
                <div key={item.name} className={cn("p-4 rounded-lg space-y-2 border", item.color || "bg-muted/50")}>
                    <p className="font-semibold">{item.name}</p>
                    <Progress value={((item.completedCount || 0) / (item.monthlyGoal || 1)) * 100} className="h-2 [&>div]:bg-current"/>
                    <p className="text-sm text-right">{item.completedCount || 0} / {item.monthlyGoal}</p>
                </div>
            ))}
            {monthlyChartData.filter(d => d.monthlyGoal).length === 0 && (
                <p className="text-muted-foreground text-center col-span-full py-4">Aucun objectif mensuel défini pour vos activités.</p>
            )}
        </CardContent>
      </Card>
    </div>
  );
}
