
"use client";

import { useState, useEffect } from 'react';
import { Wallet, Plus, Trash2, TrendingUp, TrendingDown, ChevronsUpDown, PiggyBank, ChevronLeft, ChevronRight } from 'lucide-react';
import { format, addMonths, subMonths, parse } from 'date-fns';
import { fr } from 'date-fns/locale';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Button } from '@/components/ui/button';
import { AnimatePresence, motion } from 'framer-motion';
import { Separator } from '@/components/ui/separator';
import { cn } from '@/lib/utils';
import { useLanguage } from '@/components/LanguageProvider';

interface BudgetItem {
    id: string;
    name: string;
    amount: string;
    isDefault?: boolean;
}

type ItemType = 'revenues' | 'fixedExpenses' | 'variableExpenses' | 'credits' | 'leisure' | 'extra' | 'savings';

const defaultRevenues: BudgetItem[] = [
  { id: 'salaire', name: 'Salaire', amount: '' },
  { id: 'aides', name: 'Aides', amount: '' },
  { id: 'autres', name: 'Autres', amount: '' },
];

const defaultFixedExpenses: BudgetItem[] = [
    { id: 'loyer', name: 'Loyer', amount: '' },
    { id: 'assurances', name: 'Assurances', amount: '' },
    { id: 'box-internet', name: 'Box Internet', amount: '' },
    { id: 'telephone', name: 'Téléphone', amount: '' },
    { id: 'electricite-gaz', name: 'Électricité/Gaz', amount: '' },
    { id: 'abonnements', name: 'Abonnements divers (Spotify, etc.)', amount: '' },
    { id: 'taxe-fonciere', name: 'Taxe foncière', amount: '' },
    { id: 'impots', name: 'Impôts', amount: '' },
];

const defaultVariableExpenses: BudgetItem[] = [
    { id: 'courses', name: 'Courses alimentaire', amount: '' },
    { id: 'carburant', name: 'Carburant', amount: '' },
    { id: 'entretien-voiture', name: 'Entretien voiture', amount: '' },
    { id: 'sante', name: 'Santé non couverte', amount: '' },
];

const defaultCredits: BudgetItem[] = [
    { id: 'voiture', name: 'Voiture', amount: '' },
    { id: 'maison', name: 'Maison', amount: '' },
    { id: 'pret', name: 'Prêt', amount: '' },
];

const defaultLeisure: BudgetItem[] = [
    { id: 'restaurant', name: 'Restaurant', amount: '' },
    { id: 'cine', name: 'Ciné', amount: '' },
    { id: 'concert', name: 'Concert', amount: '' },
    { id: 'activites', name: 'Activités', amount: '' },
    { id: 'shopping', name: 'Shopping', amount: '' },
    { id: 'beaute', name: 'Beauté & bien être', amount: '' },
];

const defaultExtra: BudgetItem[] = [
    { id: 'voyage', name: 'Voyage', amount: '' },
    { id: 'cadeaux', name: 'Cadeaux', amount: '' },
];


export default function BudgetPage() {
  const { t, language } = useLanguage();
  const [currentDate, setCurrentDate] = useState(new Date());
  const [revenues, setRevenues] = useState<BudgetItem[]>([]);
  const [fixedExpenses, setFixedExpenses] = useState<BudgetItem[]>([]);
  const [variableExpenses, setVariableExpenses] = useState<BudgetItem[]>([]);
  const [credits, setCredits] = useState<BudgetItem[]>([]);
  const [leisure, setLeisure] = useState<BudgetItem[]>([]);
  const [extra, setExtra] = useState<BudgetItem[]>([]);
  const [savings, setSavings] = useState<BudgetItem[]>([]);
  const [cumulativeSavings, setCumulativeSavings] = useState(0);

  const [hydrated, setHydrated] = useState(false);

  const monthKey = format(currentDate, 'yyyy-MM');
  const getLocalStorageKey = (key: string) => `budget_v6_${monthKey}_${key}`;

  // Load monthly data and calculate cumulative savings
  useEffect(() => {
    try {
      const savedRevenues = localStorage.getItem(getLocalStorageKey('revenues'));
      const initialRevenues = defaultRevenues.map(def => {
          const saved = savedRevenues ? JSON.parse(savedRevenues).find((p: BudgetItem) => p.id === def.id) : null;
          return saved ? { ...def, amount: saved.amount } : def;
      });
      const customRevenues = savedRevenues ? JSON.parse(savedRevenues).filter((p: BudgetItem) => !defaultRevenues.some(def => def.id === p.id)) : [];
      setRevenues([...initialRevenues, ...customRevenues]);

      const savedFixed = localStorage.getItem(getLocalStorageKey('fixedExpenses'));
      const initialFixed = defaultFixedExpenses.map(def => {
          const saved = savedFixed ? JSON.parse(savedFixed).find((p: BudgetItem) => p.id === def.id) : null;
          return saved ? { ...def, amount: saved.amount } : def;
      });
      const customFixed = savedFixed ? JSON.parse(savedFixed).filter((p: BudgetItem) => !defaultFixedExpenses.some(def => def.id === p.id)) : [];
      setFixedExpenses([...initialFixed, ...customFixed]);

      const savedVariable = localStorage.getItem(getLocalStorageKey('variableExpenses'));
      const initialVariable = defaultVariableExpenses.map(def => {
          const saved = savedVariable ? JSON.parse(savedVariable).find((p: BudgetItem) => p.id === def.id) : null;
          return saved ? { ...def, amount: saved.amount } : def;
      });
      const customVariable = savedVariable ? JSON.parse(savedVariable).filter((p: BudgetItem) => !defaultVariableExpenses.some(def => def.id === p.id)) : [];
      setVariableExpenses([...initialVariable, ...customVariable]);
      
      const savedCredits = localStorage.getItem(getLocalStorageKey('credits'));
      const initialCredits = defaultCredits.map(def => {
          const saved = savedCredits ? JSON.parse(savedCredits).find((p: BudgetItem) => p.id === def.id) : null;
          return saved ? { ...def, amount: saved.amount } : def;
      });
      const customCredits = savedCredits ? JSON.parse(savedCredits).filter((p: BudgetItem) => !defaultCredits.some(def => def.id === p.id)) : [];
      setCredits([...initialCredits, ...customCredits]);
      
      const savedLeisure = localStorage.getItem(getLocalStorageKey('leisure'));
      const initialLeisure = defaultLeisure.map(def => {
          const saved = savedLeisure ? JSON.parse(savedLeisure).find((p: BudgetItem) => p.id === def.id) : null;
          return saved ? { ...def, amount: saved.amount } : def;
      });
      const customLeisure = savedLeisure ? JSON.parse(savedLeisure).filter((p: BudgetItem) => !defaultLeisure.some(def => def.id === p.id)) : [];
      setLeisure([...initialLeisure, ...customLeisure]);

      const savedExtra = localStorage.getItem(getLocalStorageKey('extra'));
      const initialExtra = defaultExtra.map(def => {
          const saved = savedExtra ? JSON.parse(savedExtra).find((p: BudgetItem) => p.id === def.id) : null;
          return saved ? { ...def, amount: saved.amount } : def;
      });
      const customExtra = savedExtra ? JSON.parse(savedExtra).filter((p: BudgetItem) => !defaultExtra.some(def => def.id === p.id)) : [];
      setExtra([...initialExtra, ...customExtra]);
      
      const savedSavings = localStorage.getItem(getLocalStorageKey('savings'));
      setSavings(savedSavings ? JSON.parse(savedSavings) : []);


      // Calculate cumulative savings
      let totalCumulated = 0;
      for (let i = 0; i < localStorage.length; i++) {
        const key = localStorage.key(i);
        if (key && key.startsWith('budget_v6_') && key.endsWith('_savings')) {
            const keyMonthStr = key.substring(10, 17);
            if (keyMonthStr.match(/^\d{4}-\d{2}$/)) {
                try {
                  const keyDate = parse(keyMonthStr, 'yyyy-MM', new Date());
                  const currentMonthDate = parse(monthKey, 'yyyy-MM', new Date());
                  
                  if (keyDate < currentMonthDate) { // only sum previous months
                      const savedItems = JSON.parse(localStorage.getItem(key) || '[]') as BudgetItem[];
                      const monthTotal = savedItems.reduce((total, item) => total + parseFloat(item.amount || '0'), 0);
                      totalCumulated += monthTotal;
                  }
                } catch (keyError) {
                  console.error(`Failed to parse cumulative savings for key "${key}"`, keyError);
                }
            }
        }
      }
      setCumulativeSavings(totalCumulated);
      
    } catch (error) {
      console.error("Failed to load monthly data from localStorage", error);
       // Fallback to defaults in case of error
      setRevenues(defaultRevenues);
      setFixedExpenses(defaultFixedExpenses);
      setVariableExpenses(defaultVariableExpenses);
      setCredits(defaultCredits);
      setLeisure(defaultLeisure);
      setExtra(defaultExtra);
      setSavings([]);
    }
    setHydrated(true);
  }, [monthKey]);

  // Save data to localStorage
  useEffect(() => {
    if (hydrated) {
      try {
        // Monthly data
        localStorage.setItem(getLocalStorageKey('revenues'), JSON.stringify(revenues));
        localStorage.setItem(getLocalStorageKey('fixedExpenses'), JSON.stringify(fixedExpenses));
        localStorage.setItem(getLocalStorageKey('variableExpenses'), JSON.stringify(variableExpenses));
        localStorage.setItem(getLocalStorageKey('credits'), JSON.stringify(credits));
        localStorage.setItem(getLocalStorageKey('leisure'), JSON.stringify(leisure));
        localStorage.setItem(getLocalStorageKey('extra'), JSON.stringify(extra));
        localStorage.setItem(getLocalStorageKey('savings'), JSON.stringify(savings));

      } catch (error) {
        console.error("Failed to save data to localStorage", error);
      }
    }
  }, [revenues, fixedExpenses, variableExpenses, credits, leisure, extra, savings, hydrated, monthKey]);

  const listMap: Record<ItemType, {list: BudgetItem[], setList: React.Dispatch<React.SetStateAction<BudgetItem[]>>}> = {
      revenues: { list: revenues, setList: setRevenues },
      fixedExpenses: { list: fixedExpenses, setList: setFixedExpenses },
      variableExpenses: { list: variableExpenses, setList: setVariableExpenses },
      credits: { list: credits, setList: setCredits },
      leisure: { list: leisure, setList: setLeisure },
      extra: { list: extra, setList: setExtra },
      savings: { list: savings, setList: setSavings },
  };

  const handleItemAmountChange = (id: string, value: string, type: ItemType) => {
    const { list, setList } = listMap[type];
    const cleanValue = value.replace(/[^0-9.]/g, '');
    setList(list.map(item => item.id === id ? { ...item, amount: cleanValue } : item));
  };
  
  const handleAddItem = (type: ItemType, name: string) => {
    if (name.trim() === '') return;
    
    const newItem: BudgetItem = { id: Date.now().toString(), name: name.trim(), amount: '' };
    const { list, setList } = listMap[type];
    setList([...list, newItem]);
  }
  
  const handleRemoveItem = (id: string, type: ItemType) => {
    const { list, setList } = listMap[type];
    setList(list.filter(item => item.id !== id));
  }
  
  const calculateTotal = (list: BudgetItem[]) => {
    return list.reduce((total, item) => total + parseFloat(item.amount || '0'), 0);
  };
  
  const totalRevenues = calculateTotal(revenues);
  const totalFixedExpenses = calculateTotal(fixedExpenses);
  const totalVariableExpenses = calculateTotal(variableExpenses);
  const totalCredits = calculateTotal(credits);
  const totalLeisure = calculateTotal(leisure);
  const totalExtra = calculateTotal(extra);
  const totalSavings = calculateTotal(savings);
  const totalExpenses = totalFixedExpenses + totalVariableExpenses + totalCredits + totalLeisure + totalExtra + totalSavings;
  const balance = totalRevenues - totalExpenses;
  const totalCumulativeAndCurrentSavings = cumulativeSavings + totalSavings;

  const navigateMonth = (direction: 'prev' | 'next') => {
      setCurrentDate(current => direction === 'prev' ? subMonths(current, 1) : addMonths(current, 1));
  }

  const BudgetItemRow = ({ item, type }: { item: BudgetItem, type: ItemType }) => {
     const [localAmount, setLocalAmount] = useState(item.amount);
     
     useEffect(() => {
        setLocalAmount(item.amount);
     }, [item.amount]);

     const handleBlur = () => {
        handleItemAmountChange(item.id, localAmount, type);
     }

     const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
        const cleanValue = e.target.value.replace(/[^0-9,.]/g, '').replace(',', '.');
        setLocalAmount(cleanValue);
     }
     
     return (
        <motion.div
            layout
            initial={{ opacity: 0, y: -10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, x: -20 }}
            className="flex items-center gap-2 group"
        >
            <span className="flex-1 text-sm">{item.name}</span>
            <div className="relative w-28">
                <Input
                    type="text"
                    inputMode="decimal"
                    value={localAmount}
                    onChange={handleChange}
                    onBlur={handleBlur}
                    onKeyDown={(e) => {
                        if (e.key === 'Enter') {
                            (e.target as HTMLInputElement).blur();
                        }
                    }}
                    placeholder="0.00"
                    className="w-full pr-6 text-right"
                />
                <span className="absolute right-2 top-1/2 -translate-y-1/2 text-sm text-muted-foreground">€</span>
            </div>
            {!item.isDefault && (
                <Button variant="ghost" size="icon" className="size-7 opacity-0 group-hover:opacity-100" onClick={() => handleRemoveItem(item.id, type)}>
                    <Trash2 className="size-4 text-destructive" />
                </Button>
            )}
        </motion.div>
      )
  };
  
  const BudgetCategoryCard = ({ title, type, icon, colorClass, children }: { title: string, type: ItemType, icon: React.ReactNode, colorClass: string, children?: React.ReactNode }) => {
    const [newItemName, setNewItemName] = useState('');

    const onAddItem = () => {
        handleAddItem(type, newItemName);
        setNewItemName('');
    }

    return (
        <Card className={colorClass}>
            <CardHeader>
                <CardTitle className="flex items-center justify-between font-headline tracking-wide">
                    <div className="flex items-center gap-2">
                        {icon} {title}
                    </div>
                </CardTitle>
            </CardHeader>
            <CardContent className="space-y-3">
                <AnimatePresence>
                    {listMap[type].list.map(item => <BudgetItemRow key={item.id} item={item} type={type}/>)}
                </AnimatePresence>
                 {children}
                <div className="flex gap-2 pt-2">
                    <Input 
                        placeholder={t('pages.budget.newItem')} 
                        value={newItemName} 
                        onChange={e => setNewItemName(e.target.value)} 
                        onKeyDown={(e) => e.key === 'Enter' && onAddItem()}
                    />
                    <Button onClick={onAddItem} size="icon"><Plus /></Button>
                </div>
            </CardContent>
        </Card>
    )
  }

  return (
    <div className="space-y-4">
      <header className="flex flex-col md:flex-row md:items-center md:justify-between">
        <div>
            <h1 className="text-4xl font-bold font-headline tracking-tight flex items-center gap-3">
            <Wallet className="text-primary" /> {t('pages.budget.title')}
            </h1>
            <p className="text-muted-foreground mt-2 capitalize">
                {t('pages.budget.description', { month: format(currentDate, 'MMMM yyyy', { locale: language === 'fr' ? fr : undefined }) })}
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
      
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-2 items-start">
        <div className="space-y-2">
            <BudgetCategoryCard 
                title={t('pages.budget.revenues')}
                type="revenues"
                icon={<TrendingUp />}
                colorClass="bg-green-500/10 border-green-500/20"
            />
             <BudgetCategoryCard 
                title={t('pages.budget.credits')}
                type="credits"
                icon={<TrendingDown />}
                colorClass="bg-orange-500/10 border-orange-500/20"
            />
        </div>

        <div className="space-y-2 sticky top-4">
            <Card className="bg-card/80 backdrop-blur-sm">
                 <CardHeader>
                    <CardTitle className="flex items-center gap-2 font-headline tracking-wide text-primary">
                        <ChevronsUpDown /> {t('pages.budget.total')}
                    </CardTitle>
                </CardHeader>
                <CardContent className="space-y-4">
                    <div className="flex justify-between items-center p-3 rounded-lg bg-muted/50">
                        <span className="text-green-600 font-medium">{t('pages.budget.totalRevenues')}</span>
                        <span className="font-bold text-lg text-green-600">{totalRevenues.toLocaleString(language, { style: 'currency', currency: 'EUR' })}</span>
                    </div>
                    <div className="flex justify-between items-center p-3 rounded-lg bg-muted/50">
                        <span className="text-red-600 font-medium">{t('pages.budget.totalExpenses')}</span>
                        <span className="font-bold text-lg text-red-600">{totalExpenses.toLocaleString(language, { style: 'currency', currency: 'EUR' })}</span>
                    </div>
                     <div className="flex justify-between items-center p-3 rounded-lg bg-muted/50">
                        <span className="text-blue-600 font-medium">{t('pages.budget.cumulativeSavings')}</span>
                        <span className="font-bold text-lg text-blue-600">{totalCumulativeAndCurrentSavings.toLocaleString(language, { style: 'currency', currency: 'EUR' })}</span>
                    </div>
                    <Separator />
                     <div className="flex justify-between items-center p-4 rounded-lg bg-primary/20">
                        <span className="font-bold text-primary">{t('pages.budget.remainingBalance')}</span>
                        <span className="font-bold text-2xl text-primary">{balance.toLocaleString(language, { style: 'currency', currency: 'EUR' })}</span>
                    </div>
                </CardContent>
            </Card>

            <BudgetCategoryCard 
                title={t('pages.budget.savings')}
                type="savings"
                icon={<PiggyBank />}
                colorClass="bg-blue-500/10 border-blue-500/20"
            />
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-2 items-start">
         <BudgetCategoryCard 
            title={t('pages.budget.fixedExpenses')}
            type="fixedExpenses"
            icon={<TrendingDown />}
            colorClass="bg-red-500/10 border-red-500/20"
        />
        <BudgetCategoryCard 
            title={t('pages.budget.variableExpenses')}
            type="variableExpenses"
            icon={<TrendingDown />}
            colorClass="bg-yellow-500/10 border-yellow-500/20"
        />
        <BudgetCategoryCard 
            title={t('pages.budget.leisure')}
            type="leisure"
            icon={<TrendingDown />}
            colorClass="bg-pink-500/10 border-pink-500/20"
        />
       
        <BudgetCategoryCard 
            title={t('pages.budget.extra')}
            type="extra"
            icon={<TrendingDown />}
            colorClass="bg-purple-500/10 border-purple-500/20"
        />
      </div>
    </div>
  );
}

    