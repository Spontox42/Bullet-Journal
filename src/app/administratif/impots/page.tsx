"use client";

import { Landmark, FileSignature, HandCoins, Building2 } from 'lucide-react';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { useLanguage } from '@/components/LanguageProvider';

export default function ImpotsPage() {
  const { t } = useLanguage();

  return (
    <div className="space-y-8">
      <header>
        <h1 className="text-4xl font-bold font-headline tracking-tight flex items-center gap-3">
          <Landmark className="text-primary" /> {t('pages.taxes.title')}
        </h1>
        <p className="text-muted-foreground mt-2">
          {t('pages.taxes.description')}
        </p>
      </header>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 items-start">
        {/* Déclaration annuelle des revenus */}
        <Card className="h-full">
          <CardHeader>
            <CardTitle className="flex items-center gap-2"><FileSignature /> {t('pages.taxes.annualReturn.title')}</CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <CardDescription>
              {t('pages.taxes.annualReturn.description')}
            </CardDescription>
            <div className="text-sm text-muted-foreground p-3 bg-muted/50 rounded-lg space-y-2">
              <h4 className="font-semibold text-foreground">{t('pages.taxes.annualReturn.keyPoints.title')}</h4>
              <ul className="list-disc list-inside space-y-1">
                <li>{t('pages.taxes.annualReturn.keyPoints.period')}</li>
                <li>{t('pages.taxes.annualReturn.keyPoints.how')}</li>
                <li><span className="font-semibold">{t('pages.taxes.annualReturn.keyPoints.prepare.title')}</span>
                    <ul className="list-['-_'] list-inside pl-4">
                        <li>{t('pages.taxes.annualReturn.keyPoints.prepare.salaries')}</li>
                        <li>{t('pages.taxes.annualReturn.keyPoints.prepare.unemployment')}</li>
                        <li>{t('pages.taxes.annualReturn.keyPoints.prepare.bank')}</li>
                        <li>{t('pages.taxes.annualReturn.keyPoints.prepare.taxCerts')}</li>
                    </ul>
                </li>
                <li>{t('pages.taxes.annualReturn.keyPoints.action')}</li>
              </ul>
            </div>
          </CardContent>
        </Card>

        {/* Prélèvement à la source */}
        <Card className="h-full">
          <CardHeader>
            <CardTitle className="flex items-center gap-2"><HandCoins /> {t('pages.taxes.withholding.title')}</CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <CardDescription>
              {t('pages.taxes.withholding.description')}
            </CardDescription>
             <div className="text-sm text-muted-foreground p-3 bg-muted/50 rounded-lg space-y-2">
              <h4 className="font-semibold text-foreground">{t('pages.taxes.withholding.management.title')}</h4>
              <ul className="list-disc list-inside space-y-1">
                <li>{t('pages.taxes.withholding.management.checkRate')}</li>
                <li>{t('pages.taxes.withholding.management.adjust.title')}
                    <ul className="list-['-_'] list-inside pl-4">
                        <li>{t('pages.taxes.withholding.management.adjust.marriage')}</li>
                        <li>{t('pages.taxes.withholding.management.adjust.birth')}</li>
                        <li>{t('pages.taxes.withholding.management.adjust.incomeChange')}</li>
                    </ul>
                </li>
              </ul>
            </div>
          </CardContent>
        </Card>

        {/* Taxes locales */}
        <Card className="h-full">
          <CardHeader>
            <CardTitle className="flex items-center gap-2"><Building2 /> {t('pages.taxes.localTaxes.title')}</CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <CardDescription>
              {t('pages.taxes.localTaxes.description')}
            </CardDescription>
             <div className="text-sm text-muted-foreground p-3 bg-muted/50 rounded-lg space-y-2">
              <h4 className="font-semibold text-foreground">{t('pages.taxes.localTaxes.propertyTax.title')}</h4>
              <ul className="list-disc list-inside space-y-1">
                <li>{t('pages.taxes.localTaxes.propertyTax.deadline')}</li>
              </ul>
               <h4 className="font-semibold text-foreground mt-3">{t('pages.taxes.localTaxes.housingTax.title')}</h4>
                <ul className="list-disc list-inside space-y-1">
                  <li>{t('pages.taxes.localTaxes.housingTax.appliesTo')}</li>
                  <li>{t('pages.taxes.localTaxes.housingTax.deadline')}</li>
                </ul>
            </div>
          </CardContent>
        </Card>
      </div>

       <div className="text-center py-12 text-muted-foreground">
        <p>{t('pages.taxes.wip')}</p>
      </div>
    </div>
  );
}
