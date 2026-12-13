
"use client";

import { useState, useEffect } from 'react';
import { Gift, Plus, Trash2, User } from 'lucide-react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Button } from '@/components/ui/button';
import { Checkbox } from '@/components/ui/checkbox';
import { Separator } from '@/components/ui/separator';
import { AnimatePresence, motion } from 'framer-motion';
import { cn } from '@/lib/utils';
import { useLanguage } from '@/components/LanguageProvider';

interface GiftIdea {
  id: string;
  text: string;
  isPurchased: boolean;
  person?: string;
}

interface GiftData {
  [category: string]: GiftIdea[];
}

const giftCategories = {
  "women": ["birthday", "christmas"],
  "men": ["birthday", "christmas"],
  "couple": ["birthday", "christmas"],
  "children": ["birthday", "christmas"],
  "birth": ["birth"],
  "other_occasions": []
};

const getLocalStorageKey = () => `giftIdeas_v2`;

const GiftList = ({ categoryKey, data, setData, hasPersonField = false }: { categoryKey: string, data: GiftData, setData: React.Dispatch<React.SetStateAction<GiftData>>, hasPersonField?: boolean }) => {
  const { t } = useLanguage();
  const [newItemText, setNewItemText] = useState('');
  const [newPerson, setNewPerson] = useState('');
  const list = data[categoryKey] || [];

  const handleAddItem = () => {
    if (newItemText.trim() === '' || (hasPersonField && newPerson.trim() === '')) return;
    const newItem: GiftIdea = {
      id: Date.now().toString(),
      text: newItemText.trim(),
      isPurchased: false,
      person: hasPersonField ? newPerson.trim() : undefined,
    };
    setData(prev => ({ ...prev, [categoryKey]: [...(prev[categoryKey] || []), newItem] }));
    setNewItemText('');
    setNewPerson('');
  };

  const handleToggleItem = (id: string) => {
    setData(prev => ({
      ...prev,
      [categoryKey]: prev[categoryKey]?.map(item =>
        item.id === id ? { ...item, isPurchased: !item.isPurchased } : item
      ) || []
    }));
  };

  const handleRemoveItem = (id: string) => {
    setData(prev => ({
      ...prev,
      [categoryKey]: prev[categoryKey]?.filter(item => item.id !== id) || []
    }));
  };

  return (
    <div className="space-y-3">
      <div className="space-y-2">
        <AnimatePresence>
          {list.map(item => (
            <motion.div
              key={item.id}
              layout
              initial={{ opacity: 0, y: -10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, x: -20, transition: { duration: 0.2 } }}
              className="flex items-center gap-2 group"
            >
              <Checkbox
                id={`gift-${item.id}`}
                checked={item.isPurchased}
                onCheckedChange={() => handleToggleItem(item.id)}
              />
              <label
                htmlFor={`gift-${item.id}`}
                className={cn("flex-1 text-sm", item.isPurchased && "line-through text-muted-foreground")}
              >
                {item.person && <span className="font-semibold text-primary">{item.person}: </span>}
                {item.text}
              </label>
              <Button variant="ghost" size="icon" onClick={() => handleRemoveItem(item.id)} className="opacity-0 group-hover:opacity-100 size-7">
                <Trash2 className="size-4 text-destructive" />
              </Button>
            </motion.div>
          ))}
        </AnimatePresence>
      </div>
      <div className="flex gap-2">
        {hasPersonField && (
           <Input
              placeholder={t('common.forWhom')}
              value={newPerson}
              onChange={e => setNewPerson(e.target.value)}
              onKeyDown={e => e.key === 'Enter' && handleAddItem()}
            />
        )}
        <Input
          placeholder={t('common.newIdea')}
          value={newItemText}
          onChange={e => setNewItemText(e.target.value)}
          onKeyDown={e => e.key === 'Enter' && handleAddItem()}
          className="flex-grow"
        />
        <Button onClick={handleAddItem} size="icon"><Plus className="size-4" /></Button>
      </div>
    </div>
  );
};

const GiftCategoryCard = ({ titleKey, subCategoryKeys, data, setData }: { titleKey: string, subCategoryKeys: string[], data: GiftData, setData: React.Dispatch<React.SetStateAction<GiftData>> }) => {
  const { t } = useLanguage();
  
  if (subCategoryKeys.length === 0) {
      return (
         <Card className="bg-card/80 backdrop-blur-sm">
            <CardHeader>
                <CardTitle className="font-headline tracking-wide text-2xl">{t(titleKey)}</CardTitle>
            </CardHeader>
            <CardContent>
                <GiftList categoryKey={titleKey} data={data} setData={setData} />
            </CardContent>
        </Card>
      )
  }

  return (
    <Card className="bg-card/80 backdrop-blur-sm">
      <CardHeader>
        <CardTitle className="font-headline tracking-wide text-2xl">{t(titleKey)}</CardTitle>
      </CardHeader>
      <CardContent className="space-y-4">
        {subCategoryKeys.map((subKey, index) => (
          <div key={subKey}>
            {index > 0 && <Separator className="my-4" />}
            <h3 className="font-semibold mb-2">{t(`pages.gifts.subcategories.${subKey}`)}</h3>
            <GiftList categoryKey={`${titleKey}_${subKey}`} data={data} setData={setData} />
          </div>
        ))}
      </CardContent>
    </Card>
  );
};


export default function IdeesCadeauxPage() {
  const { t } = useLanguage();
  const [giftData, setGiftData] = useState<GiftData>({});
  const [hydrated, setHydrated] = useState(false);

  useEffect(() => {
    try {
      const savedData = localStorage.getItem(getLocalStorageKey());
      if (savedData) {
        setGiftData(JSON.parse(savedData));
      }
    } catch (error) { console.error("Failed to load from localStorage", error); }
    setHydrated(true);
  }, []);

  useEffect(() => {
    if (hydrated) {
      try {
        localStorage.setItem(getLocalStorageKey(), JSON.stringify(giftData));
      } catch (error) { console.error("Failed to save to localStorage", error); }
    }
  }, [giftData, hydrated]);


  return (
    <div className="space-y-8">
      <header>
        <h1 className="text-4xl font-bold font-headline tracking-tight flex items-center gap-3">
          <Gift className="text-primary" /> {t('pages.gifts.title')}
        </h1>
        <p className="text-muted-foreground mt-2">
          {t('pages.gifts.description')}
        </p>
      </header>
      
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6 items-start">
        {Object.entries(giftCategories).map(([titleKey, subCategoryKeys]) => (
            <GiftCategoryCard 
                key={titleKey}
                titleKey={`pages.gifts.categories.${titleKey}`}
                subCategoryKeys={subCategoryKeys}
                data={giftData}
                setData={setGiftData}
            />
        ))}
        <Card className="bg-card/80 backdrop-blur-sm">
            <CardHeader>
                <CardTitle className="font-headline tracking-wide text-2xl flex items-center gap-2">
                    <User /> {t('pages.gifts.categories.custom')}
                </CardTitle>
            </CardHeader>
            <CardContent>
                <GiftList categoryKey="personnalise" data={giftData} setData={setGiftData} hasPersonField={true} />
            </CardContent>
        </Card>
      </div>
    </div>
  );
}
