
"use client";

import { useState, useEffect } from 'react';
import { Leaf, Grape, Carrot, Cake, Salad, Soup, Martini } from 'lucide-react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { useLanguage } from '@/components/LanguageProvider';

const seasonalData = [
  {
    season: "Printemps",
    seasonKey: "spring",
    icon: "🌸",
    fruits: ["Cerise", "Fraise", "Rhubarbe", "Pomelo"],
    vegetables: ["Asperge", "Artichaut", "Bette", "Carotte", "Concombre", "Épinard", "Fève", "Laitue", "Navet", "Oignon nouveau", "Petit pois", "Radis"]
  },
  {
    season: "Été",
    seasonKey: "summer",
    icon: "☀️",
    fruits: ["Abricot", "Cassis", "Figue", "Framboise", "Groseille", "Melon", "Mirabelle", "Mûre", "Myrtille", "Nectarine", "Pêche", "Prune"],
    vegetables: ["Aubergine", "Brocoli", "Concombre", "Courgette", "Fenouil", "Haricot vert", "Maïs", "Poivron", "Tomate"]
  },
  {
    season: "Automne",
    seasonKey: "autumn",
    icon: "🍂",
    fruits: ["Châtaigne", "Coing", "Figue", "Noisette", "Noix", "Poire", "Pomme", "Prune", "Raisin"],
    vegetables: ["Betterave", "Brocoli", "Carotte", "Céleri", "Champignon", "Chou-fleur", "Courge", "Épinard", "Mâche", "Panais", "Poireau"]
  },
  {
    season: "Hiver",
    seasonKey: "winter",
    icon: "❄️",
    fruits: ["Clémentine", "Kiwi", "Mandarine", "Orange", "Pamplemousse", "Poire", "Pomme"],
    vegetables: ["Carotte", "Céleri-rave", "Chou de Bruxelles", "Chou-fleur", "Endive", "Mâche", "Navet", "Oignon", "Poireau", "Salsifis", "Topinambour"]
  }
];

const mealIdeas = {
  Printemps: {
    apero: ["Verrine petits pois & menthe", "Radis avec beurre salé", "Toasts de chèvre frais aux asperges"],
    entrees: ["Salade d'épinards et fraises", "Artichauts vinaigrette", "Velouté d'asperges"],
    plats: ["Risotto aux fèves et lardons", "Quiche aux épinards et saumon", "Navarin d'agneau printanier"],
    desserts: ["Tarte à la rhubarbe meringuée", "Clafoutis aux cerises", "Fraises à la chantilly"]
  },
  Été: {
    apero: ["Gaspacho de concombre", "Brochettes de melon et jambon cru", "Toasts de tapenade et poivron grillé"],
    entrees: ["Salade de tomates, mozzarella, basilic", "Taboulé aux herbes fraîches", "Concombre à la crème"],
    plats: ["Ratatouille", "Tarte aux courgettes et à la feta", "Poivrons farcis"],
    desserts: ["Tarte aux abricots", "Glace à la framboise", "Salade de pêches et verveine"]
  },
  Automne: {
    apero: ["Toasts de champignons persillade", "Verrine de butternut et lard grillé", "Noix de Saint-Jacques poêlées"],
    entrees: ["Velouté de potimarron", "Salade de mâche, noix et poires", "Poireaux vinaigrette"],
    plats: ["Gratin de courge butternut", "Hachis parmentier de canard et panais", "Risotto aux champignons des bois"],
    desserts: ["Tarte Tatin aux pommes", "Crumble poire-chocolat", "Gâteau aux noix"]
  },
  Hiver: {
    apero: ["Verrine de betterave et pomme verte", "Toasts de boudin blanc aux pommes", "Mini-quiches aux poireaux"],
    entrees: ["Salade d'endives aux noix et roquefort", "Soupe à l'oignon gratinée", "Velouté de topinambours"],
    plats: ["Pot-au-feu", "Gratin de chou-fleur", "Tartiflette aux poireaux"],
    desserts: ["Tarte aux poires et amandes", "Salade d'oranges à la cannelle", "Moelleux à la châtaigne"]
  }
};

type Season = "Printemps" | "Été" | "Automne" | "Hiver";

function getCurrentSeason(): Season {
  const month = new Date().getMonth();
  if (month >= 2 && month <= 4) return "Printemps";
  if (month >= 5 && month <= 7) return "Été";
  if (month >= 8 && month <= 10) return "Automne";
  return "Hiver";
}

const MealIdeaCategory = ({ title, icon, ideas }: { title: string, icon: React.ReactNode, ideas: string[] }) => (
    <Card>
        <CardHeader><CardTitle className="flex items-center gap-2">{icon} {title}</CardTitle></CardHeader>
        <CardContent><ul className="list-disc list-inside space-y-2">{ideas.map(idea => <li key={idea}>{idea}</li>)}</ul></CardContent>
    </Card>
);

export default function SaisonsPage() {
  const { t } = useLanguage();
  const [currentSeason, setCurrentSeason] = useState<Season>("Printemps");
  const [hydrated, setHydrated] = useState(false);

  useEffect(() => {
    setCurrentSeason(getCurrentSeason());
    setHydrated(true);
  }, []);

  if (!hydrated) {
      return (
           <div className="space-y-8">
            <header>
                <h1 className="text-4xl font-bold font-headline tracking-tight flex items-center gap-3">
                <Leaf className="text-primary" /> {t('pages.seasonal.title')}
                </h1>
            </header>
            <div className="text-center py-12 text-muted-foreground">{t('pages.seasonal.loading')}</div>
        </div>
      );
  }

  return (
    <div className="space-y-8">
      <header>
        <h1 className="text-4xl font-bold font-headline tracking-tight flex items-center gap-3">
          <Leaf className="text-primary" /> {t('pages.seasonal.title')}
        </h1>
        <p className="text-muted-foreground mt-2">
          {t('pages.seasonal.description')}
        </p>
      </header>
      
      <Tabs defaultValue={currentSeason} className="w-full">
        <TabsList className="grid w-full grid-cols-4">
            {seasonalData.map(season => (
                <TabsTrigger key={season.seasonKey} value={season.season}>{t(`pages.seasonal.seasons.${season.seasonKey}`)}</TabsTrigger>
            ))}
        </TabsList>

        {(Object.entries(mealIdeas) as [Season, typeof mealIdeas[Season]][]).map(([season, ideas]) => (
             <TabsContent key={season} value={season}>
                <div className="mt-6">
                    <h2 className="text-3xl font-bold font-headline tracking-tight text-center mb-6">
                        {t('pages.seasonal.recipeIdeas', { season: t(`pages.seasonal.seasons.${seasonalData.find(s=>s.season===season)?.seasonKey || 'spring'}`) })}
                    </h2>
                    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
                        <MealIdeaCategory title={t('pages.seasonal.categories.appetizer')} icon={<Martini />} ideas={ideas.apero} />
                        <MealIdeaCategory title={t('pages.seasonal.categories.starter')} icon={<Salad />} ideas={ideas.entrees} />
                        <MealIdeaCategory title={t('pages.seasonal.categories.main')} icon={<Soup />} ideas={ideas.plats} />
                        <MealIdeaCategory title={t('pages.seasonal.categories.dessert')} icon={<Cake />} ideas={ideas.desserts} />
                    </div>
                </div>
            </TabsContent>
        ))}
      </Tabs>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-8 pt-8">
        {seasonalData.map((seasonData) => (
          <Card key={seasonData.season} className="bg-card/80 backdrop-blur-sm">
            <CardHeader>
              <CardTitle className="font-headline tracking-wide text-3xl flex items-center gap-3">
                {seasonData.icon} {t(`pages.seasonal.seasons.${seasonData.seasonKey}`)}
              </CardTitle>
            </CardHeader>
            <CardContent className="grid grid-cols-1 sm:grid-cols-2 gap-6">
              <div>
                <h3 className="font-semibold text-lg flex items-center gap-2 mb-3 text-primary"><Grape /> {t('pages.seasonal.fruits')}</h3>
                <ul className="space-y-1.5">
                  {seasonData.fruits.map((fruit) => (
                    <li key={fruit} className="text-sm">{fruit}</li>
                  ))}
                </ul>
              </div>
              <div>
                <h3 className="font-semibold text-lg flex items-center gap-2 mb-3 text-primary"><Carrot /> {t('pages.seasonal.vegetables')}</h3>
                <ul className="space-y-1.5">
                  {seasonData.vegetables.map((veg) => (
                    <li key={veg} className="text-sm">{veg}</li>
                  ))}
                </ul>
              </div>
            </CardContent>
          </Card>
        ))}
      </div>
    </div>
  );
}

    

    