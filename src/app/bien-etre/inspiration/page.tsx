
"use client";

import { useState, useEffect } from 'react';
import { Lightbulb, MessagesSquare, Brush, CheckSquare, ChevronLeft, ChevronRight, Calendar as CalendarIcon } from 'lucide-react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Textarea } from '@/components/ui/textarea';
import { format, addDays, subDays } from 'date-fns';
import { useLanguage } from '@/components/LanguageProvider';
import { Button } from '@/components/ui/button';
import { Popover, PopoverContent, PopoverTrigger } from '@/components/ui/popover';
import { Calendar } from '@/components/ui/calendar';
import { fr } from 'date-fns/locale';

const quotes = [
    { text: "Le seul moyen de faire du bon travail est d'aimer ce que vous faites.", author: "Steve Jobs" },
    { text: "Le succès, c'est tomber sept fois et se relever huit.", author: "Proverbe japonais" },
    { text: "Croyez en vous et en tout ce que vous êtes. Sachez qu'il y a quelque chose à l'intérieur de vous qui est plus grand que n'importe quel obstacle.", author: "Christian D. Larson" },
    { text: "La vie, ce n'est pas d'attendre que les orages passent, c'est d'apprendre à danser sous la pluie.", author: "Sénèque" },
    { text: "Le bonheur n'est pas quelque chose de tout fait. Il vient de vos propres actions.", author: "Dalaï Lama" }
];

interface InspirationData {
  conversation: string;
  creativeMoment: string;
  undertaking: string;
}

const getLocalStorageKey = (dateKey: string) => `inspirationPage_v2_${dateKey}`;

export default function InspirationPage() {
  const { t } = useLanguage();
  const [quote, setQuote] = useState({ text: '', author: '' });
  const [currentDate, setCurrentDate] = useState(new Date());
  const [data, setData] = useState<Partial<InspirationData>>({});
  const [hydrated, setHydrated] = useState(false);

  const dateKey = format(currentDate, 'yyyy-MM-dd');
  const locale = fr;

  useEffect(() => {
    const dayOfYear = Math.floor((currentDate.getTime() - new Date(currentDate.getFullYear(), 0, 0).getTime()) / 86400000);
    setQuote(quotes[dayOfYear % quotes.length]);

    try {
      const savedData = localStorage.getItem(getLocalStorageKey(dateKey));
      if (savedData) {
        setData(JSON.parse(savedData));
      } else {
        setData({});
      }
    } catch (error) {
      console.error("Failed to load inspiration data from localStorage", error);
    }
    setHydrated(true);
  }, [dateKey, currentDate]);

  useEffect(() => {
    if (hydrated) {
      try {
        if (Object.keys(data).length > 0 && Object.values(data).some(v => v !== '')) {
            localStorage.setItem(getLocalStorageKey(dateKey), JSON.stringify(data));
        } else {
            localStorage.removeItem(getLocalStorageKey(dateKey));
        }
      } catch (error) {
        console.error("Failed to save inspiration data to localStorage", error);
      }
    }
  }, [data, dateKey, hydrated]);
  
  const handleChange = (field: keyof InspirationData, value: string) => {
    setData(prev => ({...prev, [field]: value}));
  }

  const navigateDate = (direction: 'prev' | 'next') => {
      setCurrentDate(d => direction === 'prev' ? subDays(d, 1) : addDays(d, 1));
  }

  if (!hydrated) {
      return null;
  }

  return (
    <div className="space-y-8">
      <header className="flex flex-col md:flex-row md:items-start md:justify-between">
        <div>
          <h1 className="text-4xl font-bold font-headline tracking-tight flex items-center gap-3">
            <Lightbulb className="text-primary" /> {t('pages.inspiration.title')}
          </h1>
          <p className="text-muted-foreground mt-2">
            {t('pages.inspiration.description')}
          </p>
        </div>
        <div className="flex items-center gap-2 mt-4 md:mt-0">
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
          <Card className="md:col-span-2 bg-gradient-to-br from-primary/20 to-card">
            <CardHeader>
                <CardTitle className="font-headline tracking-wide">{t('pages.inspiration.quoteTitle')}</CardTitle>
            </CardHeader>
            <CardContent className="text-center flex flex-col items-center justify-center">
              <blockquote className="text-xl font-semibold leading-relaxed">
                "{quote.text}"
              </blockquote>
              <cite className="mt-4 block text-md text-muted-foreground not-italic">
                - {quote.author}
              </cite>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
                <CardTitle className="flex items-center gap-2"><MessagesSquare className="text-primary"/>{t('pages.inspiration.conversationTitle')}</CardTitle>
            </CardHeader>
            <CardContent>
                <Textarea 
                    placeholder={t('pages.inspiration.conversationPlaceholder')}
                    rows={5}
                    value={data.conversation || ''}
                    onChange={(e) => handleChange('conversation', e.target.value)}
                />
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
                <CardTitle className="flex items-center gap-2"><Brush className="text-primary"/>{t('pages.inspiration.creativeTitle')}</CardTitle>
            </CardHeader>
            <CardContent>
                <Textarea 
                    placeholder={t('pages.inspiration.creativePlaceholder')}
                    rows={5}
                    value={data.creativeMoment || ''}
                    onChange={(e) => handleChange('creativeMoment', e.target.value)}
                />
            </CardContent>
          </Card>

           <Card className="md:col-span-2">
            <CardHeader>
                <CardTitle className="flex items-center gap-2"><CheckSquare className="text-primary"/>{t('pages.inspiration.undertakingTitle')}</CardTitle>
            </CardHeader>
            <CardContent>
                <Textarea 
                    placeholder={t('pages.inspiration.undertakingPlaceholder')}
                    rows={3}
                     value={data.undertaking || ''}
                    onChange={(e) => handleChange('undertaking', e.target.value)}
                />
            </CardContent>
          </Card>
      </div>
    </div>
  );
}
