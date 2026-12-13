"use client";

import React, { useState, useMemo, useEffect } from 'react';
import { format, parseISO } from 'date-fns';
import { fr, enUS } from 'date-fns/locale';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Target, Plus, Trash2, Calendar as CalendarIcon } from 'lucide-react';
import { cn } from '@/lib/utils';
import { AnimatePresence, motion } from 'framer-motion';
import { Checkbox } from '@/components/ui/checkbox';
import { Popover, PopoverContent, PopoverTrigger } from '@/components/ui/popover';
import { Calendar } from '@/components/ui/calendar';
import { DateRange } from 'react-day-picker';
import { ScrollArea } from '@/components/ui/scroll-area';
import { useLanguage } from '@/components/LanguageProvider';

interface Objective {
  id: string;
  text: string;
  completed: boolean;
  startDate?: string;
  endDate?: string;
  completionDate?: string;
}

const getMainObjectivesStorageKey = () => `global_objectives_v1`;
const getQuarterlyObjectivesStorageKey = () => `quarterly_objectives_v1`;
const getSemiannualObjectivesStorageKey = () => `semiannual_objectives_v1`;

export default function ObjectifsPage() {
  const { t, language } = useLanguage();
  const [hydrated, setHydrated] = useState(false);
  
  const [mainObjectives, setMainObjectives] = useState<Objective[]>([]);
  const [quarterlyObjectives, setQuarterlyObjectives] = useState<Objective[]>([]);
  const [semiannualObjectives, setSemiannualObjectives] = useState<Objective[]>([]);
  
  const [newMainObjectiveText, setNewMainObjectiveText] = useState('');
  const [objectiveDateRange, setObjectiveDateRange] = useState<DateRange | undefined>();
  const [newQuarterlyObjectiveText, setNewQuarterlyObjectiveText] = useState('');
  const [newSemiannualObjectiveText, setNewSemiannualObjectiveText] = useState('');
  
  const locale = language === 'fr' ? fr : enUS;

  useEffect(() => {
    try {
      const globalObjectives: Objective[] = JSON.parse(localStorage.getItem(getMainObjectivesStorageKey()) || '[]');
      setMainObjectives(globalObjectives);
      const quarterlyObjs: Objective[] = JSON.parse(localStorage.getItem(getQuarterlyObjectivesStorageKey()) || '[]');
      setQuarterlyObjectives(quarterlyObjs);
      const semiannualObjs: Objective[] = JSON.parse(localStorage.getItem(getSemiannualObjectivesStorageKey()) || '[]');
      setSemiannualObjectives(semiannualObjs);
    } catch (error) {
        console.error('Failed to load objectives from local storage', error);
    }
    setHydrated(true);
  }, []);

  useEffect(() => {
    if (hydrated) {
        try {
            localStorage.setItem(getMainObjectivesStorageKey(), JSON.stringify(mainObjectives));
            localStorage.setItem(getQuarterlyObjectivesStorageKey(), JSON.stringify(quarterlyObjectives));
            localStorage.setItem(getSemiannualObjectivesStorageKey(), JSON.stringify(semiannualObjectives));
        } catch(error) {
            console.error("Failed to save objectives", error);
        }
    }
  }, [mainObjectives, quarterlyObjectives, semiannualObjectives, hydrated]);

  const handleAddMainObjective = () => {
    if (newMainObjectiveText.trim() === '') return;
    const newObjective: Objective = { 
        id: Date.now().toString(), 
        text: newMainObjectiveText.trim(), 
        completed: false, 
        startDate: objectiveDateRange?.from ? format(objectiveDateRange.from, 'yyyy-MM-dd') : undefined,
        endDate: objectiveDateRange?.to ? format(objectiveDateRange.to, 'yyyy-MM-dd') : undefined,
    };
    setMainObjectives(prev => [...prev, newObjective]);
    setNewMainObjectiveText('');
    setObjectiveDateRange(undefined);
  }

  const handleToggleMainObjective = (id: string) => {
    setMainObjectives(prev => prev.map(obj => obj.id === id ? { ...obj, completed: !obj.completed, completionDate: !obj.completed ? format(new Date(), 'dd/MM/yyyy') : undefined } : obj));
  };

  const handleRemoveMainObjective = (id: string) => {
    setMainObjectives(prev => prev.filter(obj => obj.id !== id));
  }

  const handleAddQuarterlyObjective = () => {
    if (newQuarterlyObjectiveText.trim() === '') return;
    const newObjective: Objective = { id: Date.now().toString(), text: newQuarterlyObjectiveText.trim(), completed: false };
    setQuarterlyObjectives(prev => [...prev, newObjective]);
    setNewQuarterlyObjectiveText('');
  }

  const handleToggleQuarterlyObjective = (id: string) => {
    setQuarterlyObjectives(prev => prev.map(obj => obj.id === id ? { ...obj, completed: !obj.completed, completionDate: !obj.completed ? format(new Date(), 'dd/MM/yyyy') : undefined } : obj));
  };

  const handleRemoveQuarterlyObjective = (id: string) => {
    setQuarterlyObjectives(prev => prev.filter(obj => obj.id !== id));
  };
  
  const handleAddSemiannualObjective = () => {
    if (newSemiannualObjectiveText.trim() === '') return;
    const newObjective: Objective = { id: Date.now().toString(), text: newSemiannualObjectiveText.trim(), completed: false };
    setSemiannualObjectives(prev => [...prev, newObjective]);
    setNewSemiannualObjectiveText('');
  }
  
  const handleToggleSemiannualObjective = (id: string) => {
      setSemiannualObjectives(prev => prev.map(obj => obj.id === id ? { ...obj, completed: !obj.completed, completionDate: !obj.completed ? format(new Date(), 'dd/MM/yyyy') : undefined } : obj));
  };

  const handleRemoveSemiannualObjective = (id: string) => {
      setSemiannualObjectives(prev => prev.filter(obj => obj.id !== id));
  };

  const ObjectiveList = ({ objectives, onToggle, onRemove, showDate = false }: { objectives: Objective[], onToggle: (id: string) => void, onRemove: (id: string) => void, showDate?: boolean }) => (
      <ScrollArea className="h-32">
          <AnimatePresence>
          {objectives.map(obj => (
              <motion.div 
              key={obj.id}
              layout
              initial={{ opacity: 0, y: -10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, x: -20, transition: { duration: 0.2 } }}
              className="flex items-center gap-2 group text-sm p-2 rounded-md hover:bg-muted/50"
              >
              <Checkbox id={`obj-${obj.id}`} checked={obj.completed} onCheckedChange={() => onToggle(obj.id)} />
              <div className="flex-1">
                  <label htmlFor={`obj-${obj.id}`} className={cn("flex-1", obj.completed && "line-through text-muted-foreground")}>{obj.text}</label>
                  {showDate && (obj.startDate || obj.endDate) && (
                      <p className="text-xs text-muted-foreground">
                          {obj.startDate && format(parseISO(obj.startDate), "d MMM", { locale })}
                          {obj.endDate && ` - ${format(parseISO(obj.endDate), "d MMM", { locale })}`}
                      </p>
                  )}
                  {obj.completed && obj.completionDate && (
                      <p className="text-xs text-primary">
                          {t('pages.projects.completedOn', { date: obj.completionDate })}
                      </p>
                  )}
              </div>
              <Button variant="ghost" size="icon" onClick={() => onRemove(obj.id)} className="opacity-0 group-hover:opacity-100 size-7"><Trash2 className="size-4 text-destructive" /></Button>
              </motion.div>
          ))}
          </AnimatePresence>
          {objectives.length === 0 && (
          <p className="text-center text-muted-foreground pt-8">{t('pages.projects.noObjectives')}</p>
          )}
      </ScrollArea>
  );

  if (!hydrated) {
    return (
        <div className="space-y-8 animate-pulse">
             <header>
                <div className="h-10 bg-muted rounded-md w-1/3"></div>
                <div className="h-6 mt-2 bg-muted rounded-md w-2/3"></div>
            </header>
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
                <div className="h-48 bg-muted rounded-lg"></div>
                <div className="h-48 bg-muted rounded-lg"></div>
                <div className="h-48 bg-muted rounded-lg"></div>
            </div>
        </div>
    );
  }

  return (
    <div className="space-y-8">
      <header>
        <h1 className="text-4xl font-bold font-headline tracking-tight flex items-center gap-3">
          <Target className="text-primary" /> {t('pages.objectifs.title')}
        </h1>
        <p className="text-muted-foreground mt-2">
          {t('pages.objectifs.description')}
        </p>
      </header>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <Card>
          <CardHeader>
            <CardTitle>{t('pages.yearPage.tabs.main')}</CardTitle>
            <CardDescription>Objectifs avec des dates précises. Ils s'afficheront sur le calendrier.</CardDescription>
          </CardHeader>
          <CardContent>
            <ObjectiveList objectives={mainObjectives} onToggle={handleToggleMainObjective} onRemove={handleRemoveMainObjective} showDate={true} />
            <div className="flex flex-wrap gap-2 items-center pt-4 border-t" onKeyDown={(e) => e.key === 'Enter' && handleAddMainObjective()}>
              <Input placeholder={t('pages.projects.newObjectivePlaceholder')} value={newMainObjectiveText} onChange={(e) => setNewMainObjectiveText(e.target.value)} className="flex-grow min-w-[200px]" />
              <Popover>
                <PopoverTrigger asChild>
                  <Button variant={"outline"} className={cn("w-auto justify-start text-left font-normal",!objectiveDateRange && "text-muted-foreground")}>
                    <CalendarIcon className="mr-2 h-4 w-4" />
                    {objectiveDateRange?.from ? (objectiveDateRange.to ? (<>{format(objectiveDateRange.from, "LLL dd, y", {locale})} - {format(objectiveDateRange.to, "LLL dd, y", {locale})}</>) : (format(objectiveDateRange.from, "LLL dd, y", {locale}))) : (<span>{t('pages.projects.dateRangePlaceholder')}</span>)}
                  </Button>
                </PopoverTrigger>
                <PopoverContent className="w-auto p-0" align="start">
                  <Calendar initialFocus mode="range" defaultMonth={objectiveDateRange?.from} selected={objectiveDateRange} onSelect={setObjectiveDateRange} numberOfMonths={2} />
                </PopoverContent>
              </Popover>
              <Button onClick={handleAddMainObjective} size="icon"><Plus /></Button>
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardHeader>
            <CardTitle>{t('pages.yearPage.tabs.quarterly')}</CardTitle>
            <CardDescription>Objectifs pour les 3 prochains mois.</CardDescription>
          </CardHeader>
          <CardContent>
            <ObjectiveList objectives={quarterlyObjectives} onToggle={handleToggleQuarterlyObjective} onRemove={handleRemoveQuarterlyObjective} />
            <div className="flex gap-2 items-center pt-4 border-t" onKeyDown={(e) => e.key === 'Enter' && handleAddQuarterlyObjective()}>
              <Input placeholder={t('pages.yearPage.newQuarterlyPlaceholder')} value={newQuarterlyObjectiveText} onChange={(e) => setNewQuarterlyObjectiveText(e.target.value)} className="flex-grow" />
              <Button onClick={handleAddQuarterlyObjective} size="icon"><Plus /></Button>
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardHeader>
            <CardTitle>{t('pages.yearPage.tabs.semiannual')}</CardTitle>
            <CardDescription>Objectifs pour les 6 prochains mois.</CardDescription>
          </CardHeader>
          <CardContent>
            <ObjectiveList objectives={semiannualObjectives} onToggle={handleToggleSemiannualObjective} onRemove={handleRemoveSemiannualObjective} />
             <div className="flex gap-2 items-center pt-4 border-t" onKeyDown={(e) => e.key === 'Enter' && handleAddSemiannualObjective()}>
              <Input placeholder={t('pages.yearPage.newSemiannualPlaceholder')} value={newSemiannualObjectiveText} onChange={(e) => setNewSemiannualObjectiveText(e.target.value)} className="flex-grow" />
              <Button onClick={handleAddSemiannualObjective} size="icon"><Plus /></Button>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
