
"use client";

import { useState, useEffect, useMemo, useRef } from 'react';
import { UtensilsCrossed, ShoppingCart, ChevronLeft, ChevronRight } from 'lucide-react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Textarea } from '@/components/ui/textarea';
import { Label } from '@/components/ui/label';
import { format, startOfWeek, endOfWeek, addWeeks, subWeeks } from 'date-fns';
import { fr, enUS } from 'date-fns/locale';
import { Button } from '@/components/ui/button';
import { useLanguage } from '@/components/LanguageProvider';

const getMealStorageKey = (weekKey: string) => `mealPlanner_meals_${weekKey}`;
const getShoppingListStorageKey = (weekKey: string) => `mealPlanner_shoppingList_${weekKey}`;

type MealData = {
  [day: string]: {
    [meal: string]: string;
  };
};

const AutoGrowTextarea = ({
  value,
  onChange,
  ...props
}: React.ComponentProps<typeof Textarea>) => {
  const textareaRef = useRef<HTMLTextAreaElement>(null);

  useEffect(() => {
    if (textareaRef.current) {
      textareaRef.current.style.height = 'auto';
      textareaRef.current.style.height = `${textareaRef.current.scrollHeight}px`;
    }
  }, [value]);

  return <Textarea ref={textareaRef} {...props} value={value} onChange={onChange} rows={1} />;
};

export default function MenusPage() {
  const { t, language } = useLanguage();
  const [currentDate, setCurrentDate] = useState(new Date());
  const [mealData, setMealData] = useState<MealData>({});
  const [shoppingList, setShoppingList] = useState('');
  const [hydrated, setHydrated] = useState(false);

  const firstDayOfWeek = useMemo(() => startOfWeek(currentDate, { weekStartsOn: 1 }), [currentDate]);
  const lastDayOfWeek = useMemo(() => endOfWeek(currentDate, { weekStartsOn: 1 }), [currentDate]);
  const weekKey = useMemo(() => format(firstDayOfWeek, 'yyyy-MM-dd'), [firstDayOfWeek]);
  const locale = useMemo(() => language === 'fr' ? fr : enUS, [language]);
  
  const daysOfWeek = useMemo(() => [
    t('pages.mealPlanner.days.monday'), t('pages.mealPlanner.days.tuesday'), t('pages.mealPlanner.days.wednesday'), 
    t('pages.mealPlanner.days.thursday'), t('pages.mealPlanner.days.friday'), t('pages.mealPlanner.days.saturday'), 
    t('pages.mealPlanner.days.sunday')
  ], [t]);

  const meals = useMemo(() => [
    t('pages.mealPlanner.meals.breakfast'), t('pages.mealPlanner.meals.lunch'), t('pages.mealPlanner.meals.dinner')
  ], [t]);

  useEffect(() => {
    try {
      const savedMealData = localStorage.getItem(getMealStorageKey(weekKey));
      setMealData(savedMealData ? JSON.parse(savedMealData) : {});

      const savedShoppingList = localStorage.getItem(getShoppingListStorageKey(weekKey));
      setShoppingList(savedShoppingList || '');
    } catch (error) {
      console.error("Failed to load data from localStorage", error);
      setMealData({});
      setShoppingList('');
    }
    setHydrated(true);
  }, [weekKey]);

  useEffect(() => {
    if (hydrated) {
      try {
        localStorage.setItem(getMealStorageKey(weekKey), JSON.stringify(mealData));
        localStorage.setItem(getShoppingListStorageKey(weekKey), shoppingList);
      } catch (error) {
        console.error("Failed to save data to localStorage", error);
      }
    }
  }, [mealData, shoppingList, weekKey, hydrated]);

  const handleChange = (day: string, meal: string, value: string) => {
    setMealData(prev => {
      const dayMeals = prev[day] || {};
      const newDayMeals = { ...dayMeals, [meal]: value };
      const newMealData = { ...prev, [day]: newDayMeals };

      if (Object.values(newDayMeals).every(m => m === '')) {
        delete newMealData[day];
      }
      
      return newMealData;
    });
  };

  const navigateWeek = (direction: 'prev' | 'next') => {
      setCurrentDate(current => direction === 'prev' ? subWeeks(current, 1) : addWeeks(current, 1));
  }
  
  if (!hydrated) {
      return (
         <div className="space-y-8">
          <header>
            <h1 className="text-4xl font-bold font-headline tracking-tight flex items-center gap-3">
              <UtensilsCrossed className="text-primary" /> {t('pages.mealPlanner.title')}
            </h1>
            <p className="text-muted-foreground mt-2">
              {t('pages.mealPlanner.description', { 
                start: format(firstDayOfWeek, 'd MMMM', { locale }),
                end: format(lastDayOfWeek, 'd MMMM yyyy', { locale })
              })}
            </p>
          </header>
           <div className="text-center py-12 text-muted-foreground">
            <p>{t('pages.mealPlanner.loading')}</p>
          </div>
        </div>
      )
  }

  return (
    <div className="space-y-8">
      <header className="flex flex-col md:flex-row md:items-center md:justify-between">
        <div>
          <h1 className="text-4xl font-bold font-headline tracking-tight flex items-center gap-3">
            <UtensilsCrossed className="text-primary" /> {t('pages.mealPlanner.title')}
          </h1>
          <p className="text-muted-foreground mt-2">
            {t('pages.mealPlanner.description', { 
              start: format(firstDayOfWeek, 'd MMMM', { locale }),
              end: format(lastDayOfWeek, 'd MMMM yyyy', { locale })
            })}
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

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {daysOfWeek.map((day) => (
          <Card key={day} className="bg-card/80 backdrop-blur-sm">
            <CardHeader>
              <CardTitle className="font-headline text-2xl tracking-wide text-center">{day}</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              {meals.map((meal) => (
                <div key={meal} className="space-y-1.5">
                  <Label htmlFor={`${day}-${meal}`} className="text-sm font-medium text-muted-foreground">
                    {meal}
                  </Label>
                  <AutoGrowTextarea
                    id={`${day}-${meal}`}
                    value={mealData[day]?.[meal] || ''}
                    onChange={(e) => handleChange(day, meal, e.target.value)}
                    className="bg-background/70 border-0 border-b-2 rounded-none focus-visible:ring-0 focus-visible:ring-offset-0 focus:border-primary px-1 py-1 resize-none overflow-hidden"
                  />
                </div>
              ))}
            </CardContent>
          </Card>
        ))}
      </div>
      
      <Card>
        <CardHeader>
          <CardTitle className="font-headline text-2xl tracking-wide flex items-center gap-3">
            <ShoppingCart className="text-primary"/>
            {t('pages.mealPlanner.shoppingList.title')}
          </CardTitle>
        </CardHeader>
        <CardContent>
          <Textarea
            value={shoppingList}
            onChange={(e) => setShoppingList(e.target.value)}
            rows={10}
            placeholder={t('pages.mealPlanner.shoppingList.placeholder')}
            className="w-full text-base"
          />
        </CardContent>
      </Card>

    </div>
  );
}
