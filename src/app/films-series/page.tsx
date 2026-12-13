
"use client";

import { useState, useEffect, useMemo } from 'react';
import { Clapperboard, Film, Tv } from 'lucide-react';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { AnimatePresence, motion } from 'framer-motion';
import { cn } from '@/lib/utils';
import { Star } from 'lucide-react';
import { Badge } from '@/components/ui/badge';
import { useLanguage } from '@/components/LanguageProvider';
import { useToast } from '@/hooks/use-toast';

type MediaType = 'Film' | 'Série';

export interface MediaItem {
  id: string;
  type: MediaType;
  title: string;
  genre: string;
  status: 'À voir' | 'En cours' | 'Vu';
  rating: number; // 0-5
  summary: string;
}

const getLocalStorageKey = (type: MediaType) => `mediaTracker_${type}_v1`;

const StarRating = ({ rating, setRating, readOnly = false }: { rating: number, setRating?: (rating: number) => void, readOnly?: boolean }) => {
  return (
    <div className="flex items-center gap-1">
      {[1, 2, 3, 4, 5].map((star) => (
        <Star
          key={star}
          className={cn(
            "size-5 transition-colors",
            !readOnly && "cursor-pointer",
            rating >= star ? "text-yellow-400 fill-yellow-400" : "text-muted-foreground"
          )}
          onClick={() => !readOnly && setRating && setRating(star)}
        />
      ))}
    </div>
  );
};

const MediaForm = ({ mediaItem, onSave, onCancel, type }: { mediaItem: Partial<MediaItem> | null, onSave: (item: MediaItem) => void, onCancel: () => void, type: MediaType }) => {
    const { t } = useLanguage();
    const { toast } = useToast();
    const [formData, setFormData] = useState<Omit<MediaItem, 'id' | 'type'>>({
        title: '', genre: '', status: 'À voir', rating: 0, summary: ''
    });
    const isEditing = mediaItem && 'id' in mediaItem;
    const typeLabel = type === 'Film' ? t('pages.media.tabs.movies') : t('pages.media.tabs.series');

    useEffect(() => {
        if (mediaItem) {
            setFormData({
                title: mediaItem.title || '',
                genre: mediaItem.genre || '',
                status: mediaItem.status || 'À voir',
                rating: mediaItem.rating || 0,
                summary: mediaItem.summary || '',
            });
        }
    }, [mediaItem]);

    const handleChange = (field: keyof Omit<MediaItem, 'id' | 'type'>, value: string | number) => {
        setFormData(prev => ({ ...prev, [field]: value }));
    };

    const handleSubmit = () => {
        if (!formData.title) {
            const message = t('pages.media.fieldTitle') + " is required.";
            console.error("MediaForm validation error:", message);
            toast({ variant: "destructive", title: message });
            return;
        }
        const itemToSave: MediaItem = {
            id: isEditing ? mediaItem.id! : Date.now().toString(),
            type: type,
            ...formData
        };
        onSave(itemToSave);
    };

    return (
        <Card className="mt-6">
            <CardHeader>
                <CardTitle>{isEditing ? t('pages.media.edit', { type: typeLabel }) : t('pages.media.add', { type: typeLabel })}</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div>
                        <Label htmlFor="title">{t('pages.media.fieldTitle')}</Label>
                        <Input id="title" value={formData.title} onChange={e => handleChange('title', e.target.value)} />
                    </div>
                    <div>
                        <Label htmlFor="genre">{t('pages.media.fieldGenre')}</Label>
                        <Input id="genre" value={formData.genre} onChange={e => handleChange('genre', e.target.value)} />
                    </div>
                </div>
                <div>
                    <Label htmlFor="status">{t('pages.media.fieldStatus')}</Label>
                    <Select onValueChange={(v: MediaItem['status']) => handleChange('status', v)} value={formData.status}>
                        <SelectTrigger><SelectValue /></SelectTrigger>
                        <SelectContent>
                            <SelectItem value="À voir">{t('pages.media.statusValues.toWatch')}</SelectItem>
                            <SelectItem value="En cours">{t('pages.media.statusValues.watching')}</SelectItem>
                            <SelectItem value="Vu">{t('pages.media.statusValues.watched')}</SelectItem>
                        </SelectContent>
                    </Select>
                </div>
                <div>
                    <Label htmlFor="summary">{t('pages.media.fieldSummary')}</Label>
                    <Textarea id="summary" value={formData.summary} onChange={e => handleChange('summary', e.target.value)} rows={3} />
                </div>
                <div>
                    <Label>{t('pages.media.fieldRating')}</Label>
                    <StarRating rating={formData.rating} setRating={(r) => handleChange('rating', r)} />
                </div>
                <div className="flex justify-end gap-2">
                    {isEditing && <Button variant="ghost" onClick={onCancel}>{t('common.cancel')}</Button>}
                    <Button onClick={handleSubmit}>{t('common.save')}</Button>
                </div>
            </CardContent>
        </Card>
    );
};

const MediaList = ({ items, onSelect, type }: { items: MediaItem[], onSelect: (item: MediaItem) => void, type: MediaType }) => {
    const { t } = useLanguage();
    const typeLabel = type === 'Film' ? t('pages.media.tabs.movies') : t('pages.media.tabs.series');
    const itemsByGenre = useMemo(() => {
        return items.reduce((acc, item) => {
            const genre = item.genre.trim() || 'Non classé';
            if (!acc[genre]) {
                acc[genre] = [];
            }
            acc[genre].push(item);
            return acc;
        }, {} as Record<string, MediaItem[]>);
    }, [items]);

    if (items.length === 0) {
        return (
            <div className="text-center py-12 text-muted-foreground">
                <p>{t('pages.media.noMedia', { type: typeLabel.toLowerCase() })}</p>
            </div>
        );
    }

    return (
        <div className="space-y-6 mt-6">
            {Object.entries(itemsByGenre).map(([genre, itemsInGenre]) => (
                <div key={genre}>
                    <h2 className="font-headline tracking-wide text-2xl font-bold mb-4">{genre}</h2>
                    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                        <AnimatePresence>
                            {itemsInGenre.map(item => (
                                <motion.div
                                    key={item.id}
                                    layout
                                    initial={{ opacity: 0, y: 10 }}
                                    animate={{ opacity: 1, y: 0 }}
                                    exit={{ opacity: 0, x: -20 }}
                                    onClick={() => onSelect(item)}
                                >
                                    <Card className="cursor-pointer hover:border-primary transition-colors h-full">
                                        <CardHeader>
                                            <div className="flex justify-between items-start">
                                                <CardTitle className="text-lg">{item.title}</CardTitle>
                                                <Badge variant={
                                                    item.status === 'Vu' ? 'default' :
                                                    item.status === 'En cours' ? 'secondary' : 'outline'
                                                }>{t(`pages.media.statusValues.${item.status === 'À voir' ? 'toWatch' : item.status === 'En cours' ? 'watching' : 'watched'}`)}</Badge>
                                            </div>
                                            <CardDescription>{item.genre}</CardDescription>
                                        </CardHeader>
                                        <CardContent>
                                            <StarRating rating={item.rating} readOnly />
                                            {item.summary && <p className="text-sm text-muted-foreground mt-2 line-clamp-3">{item.summary}</p>}
                                        </CardContent>
                                    </Card>
                                </motion.div>
                            ))}
                        </AnimatePresence>
                    </div>
                </div>
            ))}
        </div>
    );
};

export default function FilmsSeriesPage() {
    const { t } = useLanguage();
    const [films, setFilms] = useState<MediaItem[]>([]);
    const [series, setSeries] = useState<MediaItem[]>([]);
    const [selectedItem, setSelectedItem] = useState<MediaItem | null>(null);
    const [activeTab, setActiveTab] = useState<MediaType>('Film');
    const [hydrated, setHydrated] = useState(false);

    useEffect(() => {
        try {
            const savedFilms = localStorage.getItem(getLocalStorageKey('Film'));
            if (savedFilms) setFilms(JSON.parse(savedFilms));

            const savedSeries = localStorage.getItem(getLocalStorageKey('Série'));
            if (savedSeries) setSeries(JSON.parse(savedSeries));
        } catch (error) { console.error(error); }
        setHydrated(true);
    }, []);

    useEffect(() => {
        if (hydrated) {
            try {
                localStorage.setItem(getLocalStorageKey('Film'), JSON.stringify(films));
                localStorage.setItem(getLocalStorageKey('Série'), JSON.stringify(series));
            } catch (error) { console.error(error); }
        }
    }, [films, series, hydrated]);

    const handleSave = (item: MediaItem) => {
        const list = item.type === 'Film' ? films : series;
        const setList = item.type === 'Film' ? setFilms : setSeries;

        if (list.some(i => i.id === item.id)) {
            setList(prev => prev.map(i => i.id === item.id ? item : i));
        } else {
            setList(prev => [...prev, item]);
        }
        setSelectedItem(null);
    };

    const handleSelect = (item: MediaItem) => {
        setSelectedItem(item);
        window.scrollTo({ top: 0, behavior: 'smooth' });
    };

    const handleCancel = () => {
        setSelectedItem(null);
    };
    
    const handleTabChange = (value: string) => {
        setActiveTab(value as MediaType);
        setSelectedItem(null); // Reset form on tab change
    }

    return (
        <div className="space-y-8">
            <header>
                <h1 className="text-4xl font-bold font-headline tracking-tight flex items-center gap-3">
                    <Clapperboard className="text-primary" /> {t('pages.media.title')}
                </h1>
                <p className="text-muted-foreground mt-2">
                    {t('pages.media.description')}
                </p>
            </header>
            
            <MediaForm
                mediaItem={selectedItem}
                onSave={handleSave}
                onCancel={handleCancel}
                type={activeTab}
            />

            <Tabs value={activeTab} onValueChange={handleTabChange} className="w-full">
                <TabsList className="grid w-full grid-cols-2">
                    <TabsTrigger value="Film"><Film className="mr-2" />{t('pages.media.tabs.movies')}</TabsTrigger>
                    <TabsTrigger value="Série"><Tv className="mr-2" />{t('pages.media.tabs.series')}</TabsTrigger>
                </TabsList>
                <TabsContent value="Film">
                    <MediaList items={films} onSelect={handleSelect} type="Film" />
                </TabsContent>
                <TabsContent value="Série">
                    <MediaList items={series} onSelect={handleSelect} type="Série" />
                </TabsContent>
            </Tabs>
        </div>
    );
}

    