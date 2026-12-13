
"use client";

import { Card, CardContent } from '@/components/ui/card';
import { FileText } from 'lucide-react';
import { useLanguage } from '@/components/LanguageProvider';

export default function AdministratifPage() {
  const { t } = useLanguage();
  return (
    <div className="space-y-8">
      <header>
        <h1 className="text-4xl font-bold font-headline tracking-tight flex items-center gap-3">
          <FileText className="text-primary" /> {t('pages.admin.title')}
        </h1>
        <p className="text-muted-foreground mt-2">
          {t('pages.admin.description')}
        </p>
      </header>
      <Card className="bg-secondary/30 border-secondary">
        <CardContent className="p-6 text-secondary-foreground space-y-4">
            <p className="font-semibold text-lg">{t('pages.admin.intro.p1')}</p>
            <p>{t('pages.admin.intro.p2')}</p>
            <p>{t('pages.admin.intro.p3')}</p>
            <p className="font-semibold">👉 {t('pages.admin.intro.p4')}</p>
        </CardContent>
      </Card>
      <div className="text-center py-8 text-muted-foreground">
        <p>{t('pages.admin.selectCategory')}</p>
      </div>
    </div>
  );
}
