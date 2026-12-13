
"use client";

import { useState, useEffect } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Textarea } from '@/components/ui/textarea';
import { Input } from '@/components/ui/input';
import { format, addDays, subDays } from 'date-fns';
import { useLanguage } from '@/components/LanguageProvider';
import { Button } from '@/components/ui/button';
import { ChevronLeft, ChevronRight, Calendar as CalendarIcon } from 'lucide-react';
import { Popover, PopoverContent, PopoverTrigger } from '@/components/ui/popover';
import { Calendar } from '@/components/ui/calendar';
import { fr } from 'date-fns/locale';

interface GratitudeData {
  reason1: string;
  reason2: string;
  reason3: string;
  drawing: string;
  notes: string;
  fiertes: string;
}

const getLocalStorageKey = (dateKey: string) => `gratitudeJournal_v2_${dateKey}`;

export default function GratitudePage() {
  const { t } = useLanguage();
  const [currentDate, setCurrentDate] = useState(new Date());
  const [data, setData] = useState<Partial<GratitudeData>>({});
  const [hydrated, setHydrated] = useState(false);
  
  const dateKey = format(currentDate, 'yyyy-MM-dd');
  const locale = fr;

  useEffect(() => {
    try {
      const savedData = localStorage.getItem(getLocalStorageKey(dateKey));
      if (savedData) {
        setData(JSON.parse(savedData));
      } else {
        setData({});
      }
    } catch (error) {
      console.error("Failed to load gratitude entry from localStorage", error);
    }
    setHydrated(true);
  }, [dateKey]);

  useEffect(() => {
    if (hydrated) {
      try {
        if (Object.keys(data).length > 0 && Object.values(data).some(v => v !== '')) {
            localStorage.setItem(getLocalStorageKey(dateKey), JSON.stringify(data));
        } else {
            localStorage.removeItem(getLocalStorageKey(dateKey));
        }
      } catch (error) {
        console.error("Failed to save gratitude entry to localStorage", error);
      }
    }
  }, [data, dateKey, hydrated]);

  const handleChange = (field: keyof GratitudeData, value: string) => {
    setData(prev => ({...prev, [field]: value}));
  }

  const navigateDate = (direction: 'prev' | 'next') => {
      setCurrentDate(d => direction === 'prev' ? subDays(d, 1) : addDays(d, 1));
  }

  if (!hydrated) {
      return null;
  }

  return (
    <div className="space-y-6">
      <header className="flex flex-col md:flex-row md:items-center md:justify-between text-center md:text-left">
        <div>
          <h1 className="text-5xl font-bold font-headline tracking-tight">
            {t('pages.gratitude.title')}
          </h1>
          <div className="mt-4 flex flex-col md:flex-row items-center gap-4">
            <p className="text-lg italic text-muted-foreground">{t('pages.gratitude.subtitle1')}</p>
            <p className="text-lg italic text-muted-foreground">{t('pages.gratitude.subtitle2')}</p>
          </div>
        </div>
         <div className="flex items-center gap-2 mt-4 md:mt-0 mx-auto md:mx-0">
            <Button variant="outline" size="icon" onClick={() => navigateDate('prev')}><ChevronLeft /></Button>
            <Popover>
                <PopoverTrigger asChild>
                    <Button variant="outline" className="w-[240px] justify-start text-left font-normal">
                        <CalendarIcon className="mr-2 h-4 w-4" />
                        {format(currentDate, 'PPP', { locale })}
                    </Button>
                </PopoverTrigger>
                <PopoverContent className="w-auto p-0">
                    <Calendar
                        mode="single"
                        selected={currentDate}
                        onSelect={(date) => date && setCurrentDate(date)}
                        initialFocus
                        locale={locale}
                    />
                </PopoverContent>
            </Popover>
            <Button variant="outline" size="icon" onClick={() => navigateDate('next')}><ChevronRight /></Button>
        </div>
      </header>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {/* Left Column */}
        <div className="md:col-span-1 space-y-6">
            <Card>
                <CardHeader>
                    <CardTitle className="text-lg font-semibold">{t('pages.gratitude.prideTitle')}</CardTitle>
                </CardHeader>
                <CardContent>
                    <Textarea className="border-none focus-visible:ring-0 focus-visible:ring-offset-0" rows={5} value={data.fiertes || ''} onChange={e => handleChange('fiertes', e.target.value)} />
                </CardContent>
            </Card>
             <Card>
                <CardHeader>
                    <CardTitle className="text-lg font-semibold">{t('pages.gratitude.phraseTitle')}</CardTitle>
                </CardHeader>
                <CardContent>
                    <Textarea className="border-none focus-visible:ring-0 focus-visible:ring-offset-0" rows={4} value={data.notes || ''} onChange={e => handleChange('notes', e.target.value)} />
                </CardContent>
            </Card>
        </div>

        {/* Right Column */}
        <div className="md:col-span-1 space-y-6">
          <Card>
            <CardHeader>
              <CardTitle className="text-lg font-semibold">{t('pages.gratitude.reasonsTitle')}</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="flex items-start gap-2">
                <span className="pt-2">1.</span>
                <Input className="border-0 border-b-2 rounded-none focus-visible:ring-0 focus-visible:ring-offset-0 focus:border-primary p-2 h-auto" value={data.reason1 || ''} onChange={e => handleChange('reason1', e.target.value)} />
              </div>
              <div className="flex items-start gap-2">
                <span className="pt-2">2.</span>
                 <Input className="border-0 border-b-2 rounded-none focus-visible:ring-0 focus-visible:ring-offset-0 focus:border-primary p-2 h-auto" value={data.reason2 || ''} onChange={e => handleChange('reason2', e.target.value)} />
              </div>
              <div className="flex items-start gap-2">
                <span className="pt-2">3.</span>
                 <Input className="border-0 border-b-2 rounded-none focus-visible:ring-0 focus-visible:ring-offset-0 focus:border-primary p-2 h-auto" value={data.reason3 || ''} onChange={e => handleChange('reason3', e.target.value)} />
              </div>
            </CardContent>
          </Card>
          <Card>
            <CardHeader>
              <CardTitle className="text-lg font-semibold">{t('pages.gratitude.drawingTitle')}</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="border-dashed border-2 rounded-lg h-48 flex items-center justify-center bg-muted/20">
                <p className="text-muted-foreground">{t('pages.gratitude.drawingPlaceholder')}</p>
              </div>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
}
