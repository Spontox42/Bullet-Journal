
import { Button } from '@/components/ui/button';
import { BookOpen } from 'lucide-react';
import Link from 'next/link';

export default function Home() {
  return (
    <div className="flex flex-col items-center justify-center min-h-[80vh] text-center">
      <div className="p-8 bg-card/50 rounded-full mb-8">
        <BookOpen className="size-24 text-primary" />
      </div>
      <h1 className="text-6xl font-bold font-headline tracking-tight">
        Mon Bullet Journal
      </h1>
      <p className="mt-4 text-lg text-muted-foreground max-w-xl">
        Bienvenue dans ton espace d’organisation et de créativité. Ici, chaque page t’aide à mieux vivre, te recentrer et avancer à ton rythme.
      </p>
      <p className="mt-2 text-lg text-muted-foreground max-w-xl">
        Ton univers d’équilibre, entre clarté, motivation et bien-être.
      </p>
      <div className="mt-8 flex gap-4">
        <Button asChild>
          <Link href="/annee">Commencer</Link>
        </Button>
        <Button variant="outline" asChild>
          <Link href="/mois">Vue mensuelle</Link>
        </Button>
      </div>
    </div>
  );
}
