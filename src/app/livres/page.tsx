
"use client";

import { useState, useEffect, useMemo } from 'react';
import { BookOpen, Plus, Star } from 'lucide-react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { AnimatePresence, motion } from 'framer-motion';
import { cn } from '@/lib/utils';
import { Badge } from '@/components/ui/badge';
import { useLanguage } from '@/components/LanguageProvider';
import { useToast } from '@/hooks/use-toast';

export interface Book {
  id: string;
  title: string;
  author: string;
  genre: string;
  startDate?: string;
  endDate?: string;
  format: 'Papier' | 'Audio' | 'Ebook' | '';
  summary: string;
  likes: string;
  dislikes:string;
  rating: number; // 0-5
  conclusion: string;
  status: 'À lire' | 'En cours' | 'Terminé';
}

const getLocalStorageKey = () => `bookTracker_v1_data`;

const StarRating = ({ rating, setRating, readOnly = false }: { rating: number, setRating?: (rating: number) => void, readOnly?: boolean }) => {
  return (
    <div className="flex items-center gap-1">
      {[1, 2, 3, 4, 5].map((star) => (
        <Star
          key={star}
          className={cn(
            "size-6 transition-colors",
            !readOnly && "cursor-pointer",
            rating >= star ? "text-yellow-400 fill-yellow-400" : "text-muted-foreground"
          )}
          onClick={() => !readOnly && setRating && setRating(star)}
        />
      ))}
    </div>
  );
};

const BookForm = ({ book, onSave, onCancel }: { book: Partial<Book> | null, onSave: (book: Book) => void, onCancel: () => void }) => {
    const { t } = useLanguage();
    const { toast } = useToast();
    const [formData, setFormData] = useState<Omit<Book, 'id'>>({
      title: '', author: '', genre: '', status: 'À lire', format: '',
      startDate: '', endDate: '', summary: '', likes: '', dislikes: '', rating: 0, conclusion: ''
    });
     const isEditing = book && 'id' in book;

    useEffect(() => {
        if (book) {
            setFormData({
                title: book.title || '',
                author: book.author || '',
                genre: book.genre || '',
                status: book.status || 'À lire',
                format: book.format || '',
                startDate: book.startDate || '',
                endDate: book.endDate || '',
                summary: book.summary || '',
                likes: book.likes || '',
                dislikes: book.dislikes || '',
                rating: book.rating || 0,
                conclusion: book.conclusion || ''
            });
        }
    }, [book]);

    const handleChange = (field: keyof Omit<Book, 'id'>, value: string | number) => {
        setFormData(prev => ({...prev, [field]: value}));
    }
    
    const handleSubmit = () => {
        if (!formData.title || !formData.author) {
            const message = t('pages.books.fieldTitle') + " and " + t('pages.books.fieldAuthor') + " are required.";
            console.error("BookForm validation error:", message);
            toast({ variant: "destructive", title: message });
            return;
        }
        const bookToSave: Book = {
            id: isEditing && book.id ? book.id : Date.now().toString(),
            ...formData
        };
        onSave(bookToSave);
    }

    return (
      <Card>
        <CardHeader>
          <CardTitle className="font-headline tracking-wide">{isEditing ? t('pages.books.editTitle') : t('pages.books.addTitle')}</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="space-y-4 pr-6">
            <div className="space-y-2">
              <Label htmlFor="title">{t('pages.books.fieldTitle')}</Label>
              <Input id="title" value={formData.title} onChange={e => handleChange('title', e.target.value)} />
            </div>
            <div className="space-y-2">
              <Label htmlFor="author">{t('pages.books.fieldAuthor')}</Label>
              <Input id="author" value={formData.author} onChange={e => handleChange('author', e.target.value)} />
            </div>
            <div className="space-y-2">
              <Label htmlFor="genre">{t('pages.books.fieldGenre')}</Label>
              <Input id="genre" value={formData.genre} onChange={e => handleChange('genre', e.target.value)} placeholder={t('pages.books.genrePlaceholder')}/>
            </div>
            <div className="grid grid-cols-2 gap-4">
                 <div className="space-y-2">
                    <Label htmlFor="status">{t('pages.books.fieldStatus')}</Label>
                    <Select onValueChange={(v: Book['status']) => handleChange('status', v)} value={formData.status}>
                        <SelectTrigger><SelectValue /></SelectTrigger>
                        <SelectContent>
                        <SelectItem value="À lire">{t('pages.books.statusValues.toRead')}</SelectItem>
                        <SelectItem value="En cours">{t('pages.books.statusValues.reading')}</SelectItem>
                        <SelectItem value="Terminé">{t('pages.books.statusValues.finished')}</SelectItem>
                        </SelectContent>
                    </Select>
                </div>
                 <div className="space-y-2">
                    <Label htmlFor="format">{t('pages.books.fieldFormat')}</Label>
                    <Select onValueChange={(v: Book['format']) => handleChange('format', v)} value={formData.format}>
                        <SelectTrigger><SelectValue placeholder={t('pages.books.formatPlaceholder')}/></SelectTrigger>
                        <SelectContent>
                        <SelectItem value="Papier">{t('pages.books.formatValues.paper')}</SelectItem>
                        <SelectItem value="Audio">{t('pages.books.formatValues.audio')}</SelectItem>
                        <SelectItem value="Ebook">{t('pages.books.formatValues.ebook')}</SelectItem>
                        </SelectContent>
                    </Select>
                </div>
            </div>
            <div className="grid grid-cols-2 gap-4">
                 <div className="space-y-2">
                    <Label htmlFor="startDate">{t('pages.books.fieldStartDate')}</Label>
                    <Input id="startDate" type="date" value={formData.startDate} onChange={e => handleChange('startDate', e.target.value)} />
                </div>
                 <div className="space-y-2">
                    <Label htmlFor="endDate">{t('pages.books.fieldEndDate')}</Label>
                    <Input id="endDate" type="date" value={formData.endDate} onChange={e => handleChange('endDate', e.target.value)} />
                </div>
            </div>
            <div className="space-y-2">
                <Label htmlFor="summary">{t('pages.books.fieldSummary')}</Label>
                <Textarea id="summary" value={formData.summary} onChange={e => handleChange('summary', e.target.value)} rows={4} />
            </div>
            <div className="space-y-2">
                <Label htmlFor="likes">{t('pages.books.fieldLikes')}</Label>
                <Textarea id="likes" value={formData.likes} onChange={e => handleChange('likes', e.target.value)} rows={3} />
            </div>
            <div className="space-y-2">
                <Label htmlFor="dislikes">{t('pages.books.fieldDislikes')}</Label>
                <Textarea id="dislikes" value={formData.dislikes} onChange={e => handleChange('dislikes', e.target.value)} rows={3} />
            </div>
            <div className="space-y-2">
                <Label>{t('pages.books.fieldRating')}</Label>
                <StarRating rating={formData.rating} setRating={(r) => handleChange('rating', r)} />
            </div>
            <div className="space-y-2">
                <Label htmlFor="conclusion">{t('pages.books.fieldConclusion')}</Label>
                <Textarea id="conclusion" value={formData.conclusion} onChange={e => handleChange('conclusion', e.target.value)} rows={3} />
            </div>
            <div className="flex justify-end gap-2 pt-4">
              {isEditing && <Button variant="ghost" onClick={onCancel}>{t('common.cancel')}</Button>}
              <Button onClick={handleSubmit}>{t('common.save')}</Button>
            </div>
          </div>
        </CardContent>
      </Card>
    );
}

export default function LivresPage() {
  const { t } = useLanguage();
  const [books, setBooks] = useState<Book[]>([]);
  const [selectedBook, setSelectedBook] = useState<Book | null>(null);
  const [hydrated, setHydrated] = useState(false);

  useEffect(() => {
    try {
      const savedData = localStorage.getItem(getLocalStorageKey());
      if (savedData) {
        setBooks(JSON.parse(savedData));
      }
    } catch (error) { console.error(error); }
    setHydrated(true);
  }, []);

  useEffect(() => {
    if (hydrated) {
      try {
        localStorage.setItem(getLocalStorageKey(), JSON.stringify(books));
      } catch (error) { console.error(error); }
    }
  }, [books, hydrated]);
  
  const handleSaveBook = (book: Book) => {
    if (books.some(b => b.id === book.id)) {
      setBooks(prev => prev.map(b => b.id === book.id ? book : b));
    } else {
      setBooks(prev => [...prev, book]);
    }
    setSelectedBook(null); // Reset form after saving
  };
  
  const handleSelectBook = (book: Book) => {
      setSelectedBook(book);
  }
  
  const handleCancelEdit = () => {
      setSelectedBook(null);
  }

  const booksByGenre = useMemo(() => {
    return books.reduce((acc, book) => {
      const genre = book.genre.trim() || 'Non classé';
      if (!acc[genre]) {
        acc[genre] = [];
      }
      acc[genre].push(book);
      return acc;
    }, {} as Record<string, Book[]>);
  }, [books]);
  
  const BookCard = ({ book }: { book: Book }) => (
    <motion.div
        layout
        initial={{ opacity: 0, y: 10 }}
        animate={{ opacity: 1, y: 0 }}
        exit={{ opacity: 0, x: -20 }}
        className="bg-card/80 p-4 rounded-lg cursor-pointer hover:bg-muted/50 transition-colors"
        onClick={() => handleSelectBook(book)}
    >
        <div className="flex justify-between items-start">
            <div>
                <h3 className="font-bold text-lg">{book.title}</h3>
                <p className="text-sm text-muted-foreground">{book.author}</p>
            </div>
            <Badge variant={
                book.status === 'Terminé' ? 'default' :
                book.status === 'En cours' ? 'secondary' : 'outline'
            }>
            {book.status === 'À lire' ? t('pages.books.statusValues.toRead') :
             book.status === 'En cours' ? t('pages.books.statusValues.reading') :
             t('pages.books.statusValues.finished')}
            </Badge>
        </div>
        <div className="mt-2 flex items-center gap-2">
            <StarRating rating={book.rating} readOnly />
        </div>
    </motion.div>
  );

  return (
    <div className="space-y-8">
      <header>
        <h1 className="text-4xl font-bold font-headline tracking-tight flex items-center gap-3">
          <BookOpen className="text-primary" /> {t('pages.books.title')}
        </h1>
        <p className="text-muted-foreground mt-2">
          {t('pages.books.description')}
        </p>
      </header>
      
      <div className="space-y-8">
        <div>
            <BookForm book={selectedBook} onSave={handleSaveBook} onCancel={handleCancelEdit}/>
        </div>
        
        <div className="space-y-6">
            {books.length === 0 ? (
                <div className="text-center py-12 text-muted-foreground">
                <p>{t('pages.books.noBooks')}</p>
                </div>
            ) : (
                Object.entries(booksByGenre).map(([genre, booksInGenre]) => (
                    <div key={genre}>
                        <h2 className="font-headline tracking-wide text-2xl font-bold mb-4">{genre}</h2>
                        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                            <AnimatePresence>
                                {booksInGenre.map(book => <BookCard key={book.id} book={book} />)}
                            </AnimatePresence>
                        </div>
                    </div>
                ))
            )}
        </div>
      </div>
    </div>
  );
}

    