"use client";

import { BarChart3, LineChart, ChevronLeft, ChevronRight, PieChart as PieChartIcon } from 'lucide-react';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { ChartContainer } from '@/components/ui/chart';
import { Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, LineChart as RechartsLineChart, PieChart as RechartsPieChart, Pie, Cell, Legend } from 'recharts';
import { useState, useEffect, useMemo } from 'react';
import { format, startOfMonth, endOfMonth, addMonths, subMonths, eachDayOfInterval } from 'date-fns';
import { fr } from 'date-fns/locale';
import { Button } from '@/components/ui/button';

const moodMapping: { [key: string]: { value: number; label: string; color: string } } = {
    'heureux': { value: 5, label: 'Heureux', color: '#22c55e' },
    'joyeux': { value: 4, label: 'Joyeux', color: '#86efac' },
    'neutre': { value: 3, label: 'Neutre', color: '#a3a3a3' },
    'triste': { value: 2, label: 'Triste', color: '#93c5fd' },
    'déprimé': { value: 1, label: 'Déprimé', color: '#312e81' },
};

const yAxisTicks = Object.values(moodMapping).map(m => ({ value: m.value, label: m.label })).sort((a,b) => a.value - b.value);

const getMoodTrackerStorageKey = () => 'trackerPage_mood__trackers_humeur';

export default function HumeursGraphiquesPage() {
    const [moodData, setMoodData] = useState<any[]>([]);
    const [currentDate, setCurrentDate] = useState(new Date());
    const [hydrated, setHydrated] = useState(false);

    const firstDayOfMonth = useMemo(() => startOfMonth(currentDate), [currentDate]);
    const lastDayOfMonth = useMemo(() => endOfMonth(currentDate), [currentDate]);

    useEffect(() => {
        try {
            const savedData = localStorage.getItem(getMoodTrackerStorageKey());
            const parsedData = savedData ? JSON.parse(savedData) : {};
            const daysInMonth = eachDayOfInterval({ start: firstDayOfMonth, end: lastDayOfMonth });

            const chartData = daysInMonth.map(day => {
                const dateKey = format(day, 'yyyy-MM-dd');
                const mood = parsedData[dateKey];
                const moodInfo = mood ? moodMapping[mood] : null;
                return {
                    date: format(day, 'eee d', { locale: fr }),
                    moodValue: moodInfo ? moodInfo.value : null,
                    moodLabel: moodInfo ? moodInfo.label : 'Non enregistré',
                    fill: moodInfo ? moodInfo.color : 'transparent',
                    name: moodInfo ? moodInfo.label : null,
                };
            });
            setMoodData(chartData);
            
        } catch (error) {
            console.error("Failed to load mood data", error);
            setMoodData([]);
        }
        setHydrated(true);
    }, [currentDate, firstDayOfMonth, lastDayOfMonth]);

    const pieChartData = useMemo(() => {
        const counts = moodData.reduce((acc, day) => {
            if (day.name) {
                acc[day.name] = (acc[day.name] || 0) + 1;
            }
            return acc;
        }, {} as Record<string, number>);

        return Object.entries(counts).map(([name, value]) => ({
            name,
            value,
            fill: Object.values(moodMapping).find(m => m.label === name)?.color || '#cccccc'
        }));
    }, [moodData]);
    
    const navigateMonth = (direction: 'prev' | 'next') => {
        setCurrentDate(current => direction === 'prev' ? subMonths(current, 1) : addMonths(current, 1));
    }

    const chartConfig = {
      mood: {
        label: "Humeur",
        color: "hsl(var(--chart-1))",
      },
    };

    const hasData = useMemo(() => moodData.some(d => d.moodValue !== null), [moodData]);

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
            <BarChart3 className="text-primary" /> Graphiques des Humeurs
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
      
      <div className="grid grid-cols-1 gap-8 items-start">
        <Card>
            <CardHeader>
                <CardTitle className="flex items-center gap-2"><LineChart />Évolution de l'humeur</CardTitle>
                <CardDescription>Votre humeur enregistrée au fil du mois.</CardDescription>
            </CardHeader>
            <CardContent>
                {hasData ? (
                    <ChartContainer config={chartConfig} className="min-h-[300px] w-full">
                        <RechartsLineChart data={moodData} margin={{ top: 5, right: 20, left: 0, bottom: 20 }}>
                            <CartesianGrid strokeDasharray="3 3" />
                            <XAxis dataKey="date" interval={0} tick={{ fontSize: 12, angle: -45, textAnchor: 'end' }} />
                            <YAxis 
                                domain={[0.5, 5.5]} 
                                ticks={yAxisTicks.map(t => t.value)}
                                tickFormatter={(value) => yAxisTicks.find(t => t.value === value)?.label || ''}
                            />
                            <Tooltip
                                content={({ active, payload, label }) => {
                                    if (active && payload && payload.length && payload[0].payload.moodValue !== null) {
                                        return (
                                        <div className="rounded-lg border bg-background p-2.5 shadow-sm">
                                            <div className="grid grid-cols-2 gap-2">
                                                <div className="flex flex-col">
                                                    <span className="text-[0.70rem] uppercase text-muted-foreground">
                                                        {label}
                                                    </span>
                                                    <span className="font-bold text-foreground">
                                                        {payload[0].payload.moodLabel}
                                                    </span>
                                                </div>
                                            </div>
                                        </div>
                                        );
                                    }
                                    return null;
                                }}
                            />
                            <Line 
                                type="monotone" 
                                dataKey="moodValue" 
                                name="Humeur" 
                                stroke={chartConfig.mood.color}
                                strokeWidth={2}
                                dot={(props) => {
                                    const { cx, cy, payload, key } = props;
                                    if (!payload.moodValue) return null;
                                    return <circle key={key} cx={cx} cy={cy} r={5} fill={payload.fill} stroke={payload.fill} strokeWidth={2} />;
                                }}
                                connectNulls
                            />
                        </RechartsLineChart>
                    </ChartContainer>
                ) : (
                    <div className="text-center py-12 text-muted-foreground min-h-[300px] flex flex-col justify-center">
                        <p>Aucune donnée d'humeur à afficher pour ce mois.</p>
                        <p>Remplissez votre tracker d'humeur pour voir le graphique apparaître ici.</p>
                    </div>
                )}
            </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2"><PieChartIcon />Répartition des humeurs</CardTitle>
            <CardDescription>La part de chaque humeur enregistrée ce mois-ci.</CardDescription>
          </CardHeader>
          <CardContent>
            {hasData ? (
                <ChartContainer config={chartConfig} className="min-h-[400px] w-full">
                    <RechartsPieChart>
                        <Pie
                            data={pieChartData}
                            dataKey="value"
                            nameKey="name"
                            cx="50%"
                            cy="50%"
                            outerRadius={150}
                            labelLine={false}
                            label={({ cx, cy, midAngle, innerRadius, outerRadius, percent }) => {
                                const radius = innerRadius + (outerRadius - innerRadius) * 0.5;
                                const x = cx + radius * Math.cos(-midAngle * (Math.PI / 180));
                                const y = cy + radius * Math.sin(-midAngle * (Math.PI / 180));
                                return (
                                    <text x={x} y={y} fill="white" textAnchor="middle" dominantBaseline="central" className="text-lg font-bold">
                                        {`${(percent * 100).toFixed(0)}%`}
                                    </text>
                                );
                            }}
                        >
                            {pieChartData.map((entry, index) => (
                                <Cell key={`cell-${index}`} fill={entry.fill} />
                            ))}
                        </Pie>
                        <Legend />
                         <Tooltip
                            content={({ active, payload }) => {
                                if (active && payload && payload.length) {
                                    return (
                                    <div className="rounded-lg border bg-background p-2.5 shadow-sm">
                                        <p className="font-bold">{`${payload[0].name}: ${payload[0].value}`}</p>
                                    </div>
                                    );
                                }
                                return null;
                            }}
                        />
                    </RechartsPieChart>
                </ChartContainer>
            ) : (
                 <div className="text-center py-12 text-muted-foreground min-h-[300px] flex flex-col justify-center">
                    <p>Aucune donnée à afficher.</p>
                </div>
            )}
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
