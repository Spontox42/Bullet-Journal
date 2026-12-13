
"use client";

import { useState, useEffect } from 'react';
import { Brain, Plus, Trash2, Smile, Meh, Frown, Laugh, Annoyed, ChevronLeft, ChevronRight } from 'lucide-react';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Textarea } from '@/components/ui/textarea';
import { Label } from '@/components/ui/label';
import { RadioGroup, RadioGroupItem } from '@/components/ui/radio-group';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Badge } from '@/components/ui/badge';
import { cn } from '@/lib/utils';
import { AnimatePresence, motion } from 'framer-motion';
import { Switch } from '@/components/ui/switch';
import { format, startOfWeek, endOfWeek, addWeeks, subWeeks } from 'date-fns';
import { fr, enUS } from 'date-fns/locale';
import { useLanguage } from '@/components/LanguageProvider';

interface Interaction {
  id: string;
  who: string;
  isPositive: boolean;
}

interface WeeklyDumpData {
  mood?: string;
  keywords: string[];
  eventPositive: string;
  eventNegative: string;
  reaction: string;
  helped: string;
  hindered: string;
  emotions: string[];
  lesson: string;
  improvement: string;
  heart: string;
  letGo: string;
  carryOver: string;
  interactions: Interaction[];
}

const getLocalStorageKey = (weekKey: string) => `emotionalDump_${weekKey}`;

const initialDataState: WeeklyDumpData = {
    keywords: [],
    eventPositive: '',
    eventNegative: '',
    reaction: '',
    helped: '',
    hindered: '',
    emotions: [],
    lesson: '',
    improvement: '',
    heart: '',
    letGo: '',
    carryOver: '',
    interactions: [],
};

export default function DechargeEmotionnellePage() {
  const { t, language } = useLanguage();
  const [currentDate, setCurrentDate] = useState(new Date());
  const [data, setData] = useState<WeeklyDumpData>(initialDataState);
  
  const [newKeyword, setNewKeyword] = useState('');
  const [newInteractionWho, setNewInteractionWho] = useState('');
  const [newInteractionIsPositive, setNewInteractionIsPositive] = useState(true);

  const [hydrated, setHydrated] = useState(false);

  const locale = language === 'fr' ? fr : enUS;
  const weekKey = format(startOfWeek(currentDate, { weekStartsOn: 1 }), 'yyyy-MM-dd');
  const firstDayOfWeek = startOfWeek(currentDate, { weekStartsOn: 1 });
  const lastDayOfWeek = endOfWeek(currentDate, { weekStartsOn: 1 });

  const moodOptions = [
    { value: 'happy', icon: <Laugh className="size-8" />, label: t('pages.brainDump.moods.veryGood') },
    { value: 'good', icon: <Smile className="size-8" />, label: t('pages.brainDump.moods.good') },
    { value: 'neutral', icon: <Meh className="size-8" />, label: t('pages.brainDump.moods.neutral') },
    { value: 'sad', icon: <Frown className="size-8" />, label: t('pages.brainDump.moods.sad') },
    { value: 'annoyed', icon: <Annoyed className="size-8" />, label: t('pages.brainDump.moods.angry') },
  ];

  const emotionAdjectives = [
    'happy', 'grateful', 'serene', 'proud', 'optimistic', 'loved',
    'anxious', 'stressed', 'tired', 'frustrated', 'lonely', 'confused'
  ];

  useEffect(() => {
    try {
      const savedData = localStorage.getItem(getLocalStorageKey(weekKey));
      if (savedData) {
        const parsed = JSON.parse(savedData);
        setData({
          ...initialDataState,
          ...parsed,
          keywords: parsed.keywords || [],
          emotions: parsed.emotions || [],
          interactions: parsed.interactions || [],
        });
      } else {
        setData(initialDataState);
      }
    } catch (error) { console.error("Failed to load from localStorage", error); }
    setHydrated(true);
  }, [weekKey]);

  useEffect(() => {
    if (hydrated) {
      try {
        localStorage.setItem(getLocalStorageKey(weekKey), JSON.stringify(data));
      } catch (error) { console.error("Failed to save to localStorage", error); }
    }
  }, [data, weekKey, hydrated]);
  
  const navigateWeek = (direction: 'prev' | 'next') => {
      setCurrentDate(current => direction === 'prev' ? subWeeks(current, 1) : addWeeks(current, 1));
  }

  const handleChange = (field: keyof WeeklyDumpData, value: any) => {
    setData(prev => ({ ...prev, [field]: value }));
  };

  const handleAddKeyword = () => {
    if (newKeyword.trim() && !data.keywords.includes(newKeyword.trim())) {
      handleChange('keywords', [...data.keywords, newKeyword.trim()]);
      setNewKeyword('');
    }
  };

  const handleRemoveKeyword = (keywordToRemove: string) => {
    handleChange('keywords', data.keywords.filter(k => k !== keywordToRemove));
  };

  const toggleEmotion = (emotion: string) => {
    const newEmotions = data.emotions.includes(emotion)
      ? data.emotions.filter(e => e !== emotion)
      : [...data.emotions, emotion];
    handleChange('emotions', newEmotions);
  };
  
  const handleAddInteraction = () => {
    if (newInteractionWho.trim()) {
      const newInteraction: Interaction = {
        id: Date.now().toString(),
        who: newInteractionWho.trim(),
        isPositive: newInteractionIsPositive,
      };
      handleChange('interactions', [...data.interactions, newInteraction]);
      setNewInteractionWho('');
      setNewInteractionIsPositive(true);
    }
  };

  const handleRemoveInteraction = (id: string) => {
    handleChange('interactions', data.interactions.filter(i => i.id !== id));
  };


  return (
    <div className="space-y-8">
      <header className="flex flex-col md:flex-row md:items-center md:justify-between">
        <div>
            <h1 className="text-4xl font-bold font-headline tracking-tight flex items-center gap-3">
            <Brain className="text-primary" /> {t('pages.brainDump.title')}
            </h1>
            <p className="text-muted-foreground mt-2">
            {t('pages.brainDump.description', { start: format(firstDayOfWeek, 'd MMMM', { locale }), end: format(lastDayOfWeek, 'd MMMM yyyy', { locale }) })}
            </p>
        </div>
         <div className="flex gap-2 mt-4 md:mt-0">
            <Button variant="outline" size="icon" onClick={() => navigateWeek('prev')}>
                <ChevronLeft />
            </Button>
            <Button variant="outline" size="icon" onClick={() => navigateWeek('next')}>
                <ChevronRight />
            </Button>
        </div>
      </header>

      <div className="space-y-6">
        <Card>
          <CardHeader>
            <CardTitle>{t('pages.brainDump.section1')}</CardTitle>
          </CardHeader>
          <CardContent className="space-y-6">
            <div>
              <Label>{t('pages.brainDump.mood')}</Label>
              <RadioGroup
                value={data.mood}
                onValueChange={(value) => handleChange('mood', value)}
                className="flex justify-around mt-2"
              >
                {moodOptions.map(option => (
                  <Label key={option.value} htmlFor={`mood-${option.value}`} className="flex flex-col items-center gap-2 cursor-pointer p-2 rounded-lg hover:bg-muted transition-colors">
                    <RadioGroupItem value={option.value} id={`mood-${option.value}`} className="sr-only" />
                    <div className={cn("rounded-full p-2", data.mood === option.value && "bg-primary/20 text-primary")}>
                      {option.icon}
                    </div>
                    <span className="text-xs text-muted-foreground">{option.label}</span>
                  </Label>
                ))}
              </RadioGroup>
            </div>
            <div>
              <Label>{t('pages.brainDump.keywords')}</Label>
              <div className="flex gap-2 mt-2">
                <Input value={newKeyword} onChange={e => setNewKeyword(e.target.value)} onKeyDown={e => e.key === 'Enter' && handleAddKeyword()} placeholder={t('pages.brainDump.addKeyword')} />
                <Button onClick={handleAddKeyword}><Plus /></Button>
              </div>
              <div className="flex flex-wrap gap-2 mt-3">
                <AnimatePresence>
                {data.keywords.map(k => (
                  <motion.div key={k} initial={{ opacity: 0, scale: 0.5 }} animate={{ opacity: 1, scale: 1 }} exit={{ opacity: 0, scale: 0.5 }}>
                    <Badge variant="secondary" className="cursor-pointer" onClick={() => handleRemoveKeyword(k)}>{k} &times;</Badge>
                  </motion.div>
                ))}
                </AnimatePresence>
              </div>
            </div>
          </CardContent>
        </Card>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <Card>
              <CardHeader>
                <CardTitle>{t('pages.brainDump.section2')}</CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <Textarea value={data.eventPositive} onChange={e => handleChange('eventPositive', e.target.value)} placeholder={t('pages.brainDump.positivePlaceholder')} rows={5} />
                <Textarea value={data.eventNegative} onChange={e => handleChange('eventNegative', e.target.value)} placeholder={t('pages.brainDump.negativePlaceholder')} rows={5} />
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle>{t('pages.brainDump.section3')}</CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <Textarea value={data.reaction} onChange={e => handleChange('reaction', e.target.value)} placeholder={t('pages.brainDump.reactionPlaceholder')} />
                <Textarea value={data.helped} onChange={e => handleChange('helped', e.target.value)} placeholder={t('pages.brainDump.helpedPlaceholder')} />
                <Textarea value={data.hindered} onChange={e => handleChange('hindered', e.target.value)} placeholder={t('pages.brainDump.hinderedPlaceholder')} />
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle>{t('pages.brainDump.section4')}</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="flex flex-wrap gap-2">
                  {emotionAdjectives.map(emotion => (
                    <Button
                      key={emotion}
                      variant={data.emotions.includes(emotion) ? 'default' : 'secondary'}
                      size="sm"
                      onClick={() => toggleEmotion(emotion)}
                    >
                      {t(`pages.brainDump.emotions.${emotion}`)}
                    </Button>
                  ))}
                </div>
              </CardContent>
            </Card>
            
            <Card>
              <CardHeader>
                <CardTitle>{t('pages.brainDump.section5')}</CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <Textarea value={data.lesson} onChange={e => handleChange('lesson', e.target.value)} placeholder={t('pages.brainDump.lessonPlaceholder')} />
                <Textarea value={data.improvement} onChange={e => handleChange('improvement', e.target.value)} placeholder={t('pages.brainDump.improvementPlaceholder')} />
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle>{t('pages.brainDump.section6')}</CardTitle>
              </CardHeader>
              <CardContent>
                <Textarea value={data.heart} onChange={e => handleChange('heart', e.target.value)} placeholder={t('pages.brainDump.heartPlaceholder')} rows={8} />
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle>{t('pages.brainDump.section7')}</CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <Textarea value={data.letGo} onChange={e => handleChange('letGo', e.target.value)} placeholder={t('pages.brainDump.letGoPlaceholder')} />
                <Textarea value={data.carryOver} onChange={e => handleChange('carryOver', e.target.value)} placeholder={t('pages.brainDump.carryOverPlaceholder')} />
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle>{t('pages.brainDump.section8')}</CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="flex gap-2 items-center">
                    <Input value={newInteractionWho} onChange={e => setNewInteractionWho(e.target.value)} placeholder={t('common.who')} className="flex-grow" onKeyDown={(e) => e.key === 'Enter' && handleAddInteraction()}/>
                    <div className="flex items-center space-x-2">
                        <Label htmlFor="interaction-sentiment" className={cn(newInteractionIsPositive ? 'text-green-600' : 'text-red-600')}>{newInteractionIsPositive ? t('common.positive') : t('common.negative')}</Label>
                        <Switch id="interaction-sentiment" checked={newInteractionIsPositive} onCheckedChange={setNewInteractionIsPositive} />
                    </div>
                    <Button onClick={handleAddInteraction} size="icon"><Plus /></Button>
                </div>
                <div className="space-y-2">
                    <AnimatePresence>
                    {data.interactions.map(interaction => (
                        <motion.div 
                            key={interaction.id}
                            layout
                            initial={{ opacity: 0, x: -20 }}
                            animate={{ opacity: 1, x: 0 }}
                            exit={{ opacity: 0, x: 20 }}
                            className="flex items-center justify-between p-2 bg-muted/50 rounded-lg group"
                        >
                           <span>{interaction.who}</span>
                           <div className="flex items-center gap-2">
                            <Badge variant={interaction.isPositive ? 'default' : 'destructive'} className={cn(interaction.isPositive ? 'bg-green-500' : '')}>{interaction.isPositive ? t('common.positive') : t('common.negative')}</Badge>
                             <Button variant="ghost" size="icon" className="opacity-0 group-hover:opacity-100" onClick={() => handleRemoveInteraction(interaction.id)}>
                                <Trash2 className="size-4 text-destructive"/>
                             </Button>
                           </div>
                        </motion.div>
                    ))}
                    </AnimatePresence>
                </div>
              </CardContent>
            </Card>
        </div>
      </div>
    </div>
  );
}

    