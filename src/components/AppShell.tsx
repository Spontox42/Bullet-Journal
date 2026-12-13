
"use client";

import * as React from "react"
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import {
  SidebarProvider,
  Sidebar,
  SidebarHeader,
  SidebarContent,
  SidebarTrigger,
  SidebarMenu,
  SidebarMenuItem,
  SidebarMenuButton,
  SidebarInset,
  SidebarGroup,
  SidebarGroupLabel,
  SidebarMenuSkeleton,
  SidebarMenuSub,
  SidebarMenuSubItem,
  SidebarMenuSubButton,
  SidebarFooter,
  SidebarSeparator,
} from '@/components/ui/sidebar';
import {
  BookOpen,
  Calendar,
  Cake,
  CalendarDays,
  CalendarRange,
  BarChart3,
  Smile,
  Moon,
  Pill,
  Sparkles,
  Home,
  Droplets,
  Users,
  Settings,
  Pencil,
  Wallet,
  Clapperboard,
  Gift,
  UtensilsCrossed,
  Leaf,
  Apple,
  Brain,
  FolderKanban,
  HeartHandshake,
  Lightbulb,
  NotebookPen,
  Dumbbell,
  PartyPopper,
  Briefcase,
  FileText,
  Building,
  Landmark,
  ShieldQuestion,
  Car,
  PackageOpen,
  ChevronDown,
  Target,
} from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription, DialogFooter, DialogClose } from '@/components/ui/dialog';
import { Switch } from '@/components/ui/switch';
import { Label } from '@/components/ui/label';
import { Input } from '@/components/ui/input';
import { useEffect, useState, useMemo, ReactNode } from 'react';
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { Collapsible, CollapsibleContent, CollapsibleTrigger } from "@/components/ui/collapsible"
import { Reorder } from 'framer-motion';
import { Skeleton } from "@/components/ui/skeleton";
import { useTheme } from './ThemeProvider';
import { cn } from '@/lib/utils';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { useLanguage } from './LanguageProvider';
import { ScrollArea } from "./ui/scroll-area";


type MenuItem = {
  href: string;
  label: string;
  icon: ReactNode;
};

type MenuCategory = {
  id: string;
  titleKey: string;
  descriptionKey: string;
  icon: ReactNode;
  items: MenuItem[];
};

const menuConfig: MenuCategory[] = [
  {
    id: 'trackers',
    titleKey: 'categories.trackers.title',
    descriptionKey: 'categories.trackers.description',
    icon: <NotebookPen />,
    items: [
      { href: '/trackers/humeur', label: 'Humeur', icon: <Smile /> },
      { href: '/trackers/sommeil', label: 'Sommeil', icon: <Moon /> },
      { href: '/trackers/sport', label: 'Sport', icon: <Dumbbell /> },
      { href: '/trackers/medicaments', label: 'Médicaments', icon: <Pill /> },
      { href: '/trackers/skin-care', label: 'SkinCare', icon: <Sparkles /> },
      { href: '/trackers/menage', label: 'Ménage', icon: <Home /> },
      { href: '/trackers/cycle', label: 'Cycle', icon: <Droplets /> },
      { href: '/trackers/activite-manuelle', label: 'Activité Manuelle', icon: <Pencil /> },
    ],
  },
  {
    id: 'graphiques',
    titleKey: 'categories.charts.title',
    descriptionKey: 'categories.charts.description',
    icon: <BarChart3 />,
    items: [
        { href: '/graphiques/humeurs', label: 'Humeur', icon: <Smile /> },
        { href: '/graphiques/sommeil', label: 'Sommeil', icon: <Moon /> },
        { href: '/graphiques/sport', label: 'Sport', icon: <Dumbbell /> },
        { href: '/graphiques/medicaments', label: 'Médicaments', icon: <Pill /> },
        { href: '/graphiques/skin-care', label: 'SkinCare', icon: <Sparkles /> },
        { href: '/graphiques/activite-manuelle', label: 'Activité Manuelle', icon: <Pencil /> },
    ]
  },
  {
    id: 'bienEtre',
    titleKey: 'categories.wellBeing.title',
    descriptionKey: 'categories.wellBeing.description',
    icon: <HeartHandshake />,
    items: [
      { href: '/bien-etre/gratitude', label: 'Gratitude', icon: <NotebookPen />},
      { href: '/bien-etre/inspiration', label: 'Inspiration', icon: <Lightbulb />},
      { href: '/brain-dump', label: 'Décharge Emotionnelle', icon: <Brain /> },
    ],
  },
  {
    id: 'loisirs',
    titleKey: 'categories.hobbies.title',
    descriptionKey: 'categories.hobbies.description',
    icon: <PartyPopper />,
    items: [
      { href: '/anniversaires', label: 'Anniversaire', icon: <Cake /> },
      { href: '/idees-cadeaux', label: 'Idées Cadeaux', icon: <Gift /> },
      { href: '/films-series', label: 'Films et Séries', icon: <Clapperboard /> },
      { href: '/livres', label: 'Livres', icon: <BookOpen /> },
    ],
  },
  {
    id: 'alimentation',
    titleKey: 'categories.food.title',
    descriptionKey: 'categories.food.description',
    icon: <Apple />,
    items: [
      { href: '/alimentation/menus', label: 'Menu de la semaine', icon: <UtensilsCrossed />},
      { href: '/alimentation/saisons', label: 'Fruits et Légumes de saisons', icon: <Leaf />},
    ],
  },
  {
    id: 'administratif',
    titleKey: 'categories.admin.title',
    descriptionKey: 'categories.admin.description',
    icon: <Briefcase />,
    items: [
      { href: '/budget', label: 'Budget', icon: <Wallet /> },
      { href: '/administratif/papiers-perso', label: 'Papiers Importants', icon: <FileText /> },
      { href: '/administratif/logement', label: 'Maison ou Appartement', icon: <Building /> },
      { href: '/administratif/impots', label: 'Impôts', icon: <Landmark /> },
      { href: '/administratif/caf', label: 'Caf', icon: <ShieldQuestion /> },
      { href: '/administratif/vehicule', label: 'Vehicule', icon: <Car /> },
      { href: '/administratif/demenagement', label: 'Déménagement', icon: <PackageOpen /> },
    ],
  },
];


const getLocalStorageKey = (key: string) => `monJournal_${key}`;

const themes = [
    { name: 'rose', color: 'bg-rose-400' },
    { name: 'green', color: 'bg-green-500' },
    { name: 'blue', color: 'bg-blue-500' },
    { name: 'purple', color: 'bg-purple-500' },
]

export function AppShell({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const { setTheme } = useTheme();
  const { t } = useLanguage();
  const [isSettingsOpen, setIsSettingsOpen] = useState(false);
  const [visibleItems, setVisibleItems] = useState<Record<string, boolean>>({});
  const [itemLabels, setItemLabels] = useState<Record<string, string>>({});
  const [categoryOrder, setCategoryOrder] = useState<string[]>([]);

  const [isRenameDialogOpen, setIsRenameDialogOpen] = useState(false);
  const [renamingItem, setRenamingItem] = useState<MenuItem | null>(null);
  const [newItemName, setNewItemName] = useState('');
  
  const [hydrated, setHydrated] = useState(false);
  const [currentDateString, setCurrentDateString] = useState('');

  useEffect(() => {
    setHydrated(true);
    setCurrentDateString(new Date().toLocaleDateString('fr-FR', { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' }));

    try {
      const storedVisibility = localStorage.getItem(getLocalStorageKey('visibleItems_v2'));
      const allVisible = menuConfig.flatMap(cat => cat.items).reduce((acc, item) => ({ ...acc, [item.href]: true }), {} as Record<string, boolean>);
      
      if (storedVisibility) {
        const parsed = JSON.parse(storedVisibility);
        setVisibleItems({ ...allVisible, ...parsed });
      } else {
        setVisibleItems(allVisible);
      }

      const storedLabels = localStorage.getItem(getLocalStorageKey('itemLabels_v2'));
      if (storedLabels) {
        setItemLabels(JSON.parse(storedLabels));
      }

      const storedOrder = localStorage.getItem(getLocalStorageKey('categoryOrder_v2'));
      const defaultOrder = menuConfig.map(c => c.id);
      if (storedOrder) {
        const parsedOrder = JSON.parse(storedOrder);
        const currentIds = menuConfig.map(c => c.id);
        const validOrder = parsedOrder.filter((id: string) => currentIds.includes(id));
        const newIds = currentIds.filter(id => !validOrder.includes(id));
        setCategoryOrder([...validOrder, ...newIds]);
      } else {
        setCategoryOrder(defaultOrder);
      }

    } catch (error) {
      console.error("Could not read from localStorage", error);
      const allVisible = menuConfig.flatMap(cat => cat.items).reduce((acc, item) => ({ ...acc, [item.href]: true }), {} as Record<string, boolean>);
      setVisibleItems(allVisible);
      setCategoryOrder(menuConfig.map(c => c.id));
    }
  }, []);

  useEffect(() => {
    if (hydrated) {
      try {
        localStorage.setItem(getLocalStorageKey('visibleItems_v2'), JSON.stringify(visibleItems));
        localStorage.setItem(getLocalStorageKey('itemLabels_v2'), JSON.stringify(itemLabels));
        localStorage.setItem(getLocalStorageKey('categoryOrder_v2'), JSON.stringify(categoryOrder));
      } catch (error) {
        console.error("Failed to save AppShell settings to localStorage", error);
      }
    }
  }, [visibleItems, itemLabels, categoryOrder, hydrated]);


  const handleItemVisibilityChange = (href: string, isVisible: boolean) => {
    setVisibleItems(prev => ({ ...prev, [href]: isVisible }));
  };

  const handleRenameClick = (item: MenuItem & {label: string}) => {
    setRenamingItem(item);
    setNewItemName(item.label);
    setIsRenameDialogOpen(true);
  };
  
  const handleRenameSave = () => {
    if (renamingItem && newItemName.trim()) {
      setItemLabels(prev => ({...prev, [renamingItem.href]: newItemName.trim()}));
    }
    setIsRenameDialogOpen(false);
    setRenamingItem(null);
  }
  
  const navItems = [
    { href: '/annee', labelKey: 'pages.yearPage.title', icon: <Calendar /> },
    { href: '/objectifs', labelKey: 'pages.objectifs.title', icon: <Target /> },
    { href: '/mois', labelKey: 'pages.monthPage.title', icon: <CalendarDays /> },
    { href: '/semaines', labelKey: 'pages.weeksPage.title', icon: <CalendarRange /> },
    { href: '/projets', labelKey: 'pages.projects.title', icon: <FolderKanban /> },
  ];

  const processedMenu = useMemo(() => {
    const categoryMap = new Map(menuConfig.map(c => [c.id, c]));
    return categoryOrder
      .map(id => categoryMap.get(id))
      .filter((category): category is MenuCategory => !!category)
      .map(category => ({
        ...category,
        items: category.items
          .map(item => ({
            ...item,
            label: itemLabels[item.href] || t(item.label),
          }))
          .filter(item => visibleItems[item.href] !== false),
      }));
  }, [itemLabels, visibleItems, categoryOrder, t]);

  const allItemsForSettings = useMemo(() => {
    const categoryMap = new Map(menuConfig.map(c => [c.id, c]));
    return categoryOrder
      .map(id => categoryMap.get(id))
      .filter((c): c is MenuCategory => !!c)
      .map(category => ({
        ...category,
        items: category.items.map(item => ({
            ...item,
            label: itemLabels[item.href] || t(item.label),
        }))
    }));
  }, [itemLabels, categoryOrder, t]);
  
  if (!hydrated) {
      return (
        <div className="flex min-h-svh w-full">
            <div className="w-[16rem] h-svh p-2 border-r">
                <div className="p-2 flex flex-col gap-2">
                    <div className="flex items-center gap-2">
                        <Skeleton className="h-8 w-8"/>
                        <Skeleton className="h-6 w-32"/>
                    </div>
                </div>
                <div className="flex flex-col gap-2 overflow-auto p-2">
                    <SidebarMenuSkeleton showIcon />
                    <SidebarMenuSkeleton showIcon />
                    <SidebarMenuSkeleton showIcon />
                    <SidebarMenuSkeleton showIcon />
                </div>
            </div>
            <div className="flex-1">
                <header className="flex items-center justify-between p-4 border-b">
                    <Skeleton className="h-5 w-48" />
                </header>
                <main className="p-8">
                  <div className="space-y-8 animate-pulse">
                      <div className="h-10 bg-muted rounded-md w-64"></div>
                      <div className="h-96 bg-muted rounded-lg"></div>
                  </div>
                </main>
            </div>
        </div>
      );
  }

  return (
    <>
      <SidebarProvider>
        <Sidebar>
          <SidebarHeader>
             <div className="flex items-center gap-2">
              <Button variant="ghost" size="icon" asChild>
                  <Link href="/">
                      <BookOpen className="size-5" />
                  </Link>
              </Button>
              <h1 className="text-xl font-semibold font-headline">Mon Bullet Journal</h1>
            </div>
          </SidebarHeader>
          <SidebarContent>
              <SidebarMenu>
                  {navItems.map((item) => (
                    <SidebarGroup key={item.href}>
                        <Link href={item.href} className="w-full">
                            <SidebarGroupLabel icon={item.icon} className="font-handwriting text-lg">
                                {t(item.labelKey)}
                            </SidebarGroupLabel>
                        </Link>
                    </SidebarGroup>
                  ))}
                  
                  <SidebarSeparator className="my-1" />

                  {processedMenu.map((category) => category.items.length > 0 && (
                    <React.Fragment key={category.id}>
                  <Collapsible asChild defaultOpen>
                      <SidebarGroup>
                      <div className="flex items-center w-full">
                          <CollapsibleTrigger asChild>
                          <SidebarGroupLabel icon={category.icon} className="flex-1 font-handwriting text-lg">
                              <span className="flex items-center gap-2">
                                {t(category.titleKey)}
                                <ChevronDown className="ml-2 size-4 shrink-0 transition-transform duration-200 group-data-[state=open]:rotate-180" />
                              </span>
                          </SidebarGroupLabel>
                          </CollapsibleTrigger>
                      </div>
                      <CollapsibleContent asChild>
                          <SidebarMenu className="py-2">
                          {category.items.map((item) => (
                              <SidebarMenuItem key={item.href}>
                                  <Button asChild variant="ghost" className="w-full justify-start">
                                      <Link href={item.href}>
                                          <SidebarMenuButton isActive={pathname.startsWith(item.href)} icon={item.icon} size="default" className="font-normal">
                                          {item.label}
                                          </SidebarMenuButton>
                                      </Link>
                                  </Button>
                              </SidebarMenuItem>
                          ))}
                          </SidebarMenu>
                      </CollapsibleContent>
                      </SidebarGroup>
                  </Collapsible>
                  </React.Fragment>
                  ))}
                </SidebarMenu>
          </SidebarContent>
           <SidebarFooter>
              <SidebarMenu>
                  <SidebarMenuItem>
                      <Button onClick={() => setIsSettingsOpen(true)} variant="ghost" size="icon" className="mx-auto">
                          <Settings className="size-5"/>
                      </Button>
                  </SidebarMenuItem>
              </SidebarMenu>
          </SidebarFooter>
        </Sidebar>
        <SidebarInset>
          <header className="flex items-center justify-between p-4 border-b md:justify-end">
              <SidebarTrigger className="md:hidden" />
              <div className="font-headline font-semibold min-h-[1.25rem]">
                  {currentDateString}
              </div>
          </header>
          <main className="p-4 sm:p-6 lg:p-8">
              {children}
          </main>
        </SidebarInset>
      </SidebarProvider>

      {/* Settings Dialog */}
      <Dialog open={isSettingsOpen} onOpenChange={setIsSettingsOpen}>
        <DialogContent className="max-w-2xl">
            <DialogHeader>
                <DialogTitle>{t('settings.title')}</DialogTitle>
            </DialogHeader>
            <ScrollArea className="max-h-[70vh] pr-4">
              <Tabs defaultValue="pages" className="w-full pt-4">
                  <TabsList>
                      <TabsTrigger value="pages">{t('settings.tabs.pageManagement.title')}</TabsTrigger>
                      <TabsTrigger value="theme">{t('settings.tabs.theme.title')}</TabsTrigger>
                      <TabsTrigger value="explanations">{t('settings.tabs.explanations.title')}</TabsTrigger>
                  </TabsList>
                  <TabsContent value="theme">
                      <Card>
                          <CardHeader>
                              <CardTitle>{t('settings.tabs.theme.title')}</CardTitle>
                              <DialogDescription>
                                {t('settings.tabs.theme.description')}
                              </DialogDescription>
                          </CardHeader>
                          <CardContent className="flex flex-wrap gap-4">
                              {themes.map((theme) => (
                                  <Button
                                      key={theme.name}
                                      variant="outline"
                                      className="gap-2"
                                      onClick={() => setTheme(theme.name as any)}
                                  >
                                      <div className={cn("size-4 rounded-full", theme.color)} />
                                      <span className="capitalize">{t(`settings.tabs.theme.themes.${theme.name}`)}</span>
                                  </Button>
                              ))}
                          </CardContent>
                      </Card>
                  </TabsContent>
                  <TabsContent value="pages">
                      <Tabs defaultValue={categoryOrder[0]} className="w-full pt-4">
                          <Reorder.Group
                              as="div"
                              axis="x"
                              values={allItemsForSettings}
                              onReorder={(newOrder) => setCategoryOrder(newOrder.map(c => c.id))}
                              className="w-full"
                          >
                              <TabsList className="h-auto flex-wrap justify-start">
                              {allItemsForSettings.map(cat => (
                                  <Reorder.Item key={cat.id} value={cat} as="div" className="cursor-grab active:cursor-grabbing p-1">
                                  <TabsTrigger value={cat.id}>{t(cat.titleKey)}</TabsTrigger>
                                  </Reorder.Item>
                              ))}
                              </TabsList>
                          </Reorder.Group>
                          {allItemsForSettings.map(cat => (
                              <TabsContent key={cat.id} value={cat.id}>
                                  <div className="space-y-4 py-4">
                                      {cat.items.map(item => (
                                          <div key={item.href} className="flex items-center justify-between">
                                              <Label htmlFor={item.href} className="flex items-center gap-2">
                                                  {item.icon} {item.label}
                                              </Label>
                                              <div className="flex items-center gap-2">
                                                  <Button variant="ghost" size="icon" onClick={() => handleRenameClick(item as any)} aria-label={`Renommer ${item.label}`}>
                                                      <Pencil className="size-4" />
                                                  </Button>
                                                  <Switch
                                                      id={item.href}
                                                      checked={visibleItems[item.href] ?? true}
                                                      onCheckedChange={(checked) => handleItemVisibilityChange(item.href, checked)}
                                                  />
                                              </div>
                                          </div>
                                      ))}
                                  </div>
                              </TabsContent>
                          ))}
                      </Tabs>
                  </TabsContent>
                  <TabsContent value="explanations">
                      <div className="py-4 space-y-4">
                          {menuConfig.map(category => (
                              <div key={category.id} className="p-3 rounded-lg bg-muted/50">
                                  <h3 className="font-semibold flex items-center gap-2">{category.icon} {t(category.titleKey)}</h3>
                                  <p className="text-sm text-muted-foreground mt-1">{t(category.descriptionKey)}</p>
                              </div>
                          ))}
                      </div>
                  </TabsContent>
              </Tabs>
            </ScrollArea>
        </DialogContent>
      </Dialog>
      
      {/* Rename Dialog */}
      <Dialog open={isRenameDialogOpen} onOpenChange={setIsRenameDialogOpen}>
        <DialogContent>
            <DialogHeader>
                <DialogTitle>{t('settings.renameDialog.title')}</DialogTitle>
                <DialogDescription>
                   {t('settings.renameDialog.description', { name: renamingItem?.label || '' })}
                </DialogDescription>
            </DialogHeader>
            <div className="py-4">
                 <Input 
                    value={newItemName}
                    onChange={(e) => setNewItemName(e.target.value)}
                    onKeyDown={(e) => e.key === 'Enter' && handleRenameSave()}
                    placeholder={t('settings.renameDialog.placeholder')}
                />
            </div>
             <DialogFooter>
                <DialogClose asChild>
                    <Button variant="ghost">{t('common.cancel')}</Button>
                </DialogClose>
                <Button onClick={handleRenameSave}>{t('common.save')}</Button>
            </DialogFooter>
        </DialogContent>
      </Dialog>
    </>
  );
}
