
"use client";

import React from 'react';
import { ShieldQuestion, ClipboardList, PenSquare } from 'lucide-react';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Separator } from '@/components/ui/separator';
import { useLanguage } from '@/components/LanguageProvider';

export default function CafPage() {
  const { t } = useLanguage();

  const prestations = [
    {
      type: t('pages.caf.benefits.housing.title'),
      description: t('pages.caf.benefits.housing.description'),
      conditions: t('pages.caf.benefits.housing.conditions')
    },
    {
      type: t('pages.caf.benefits.rsa.title'),
      description: t('pages.caf.benefits.rsa.description'),
      conditions: t('pages.caf.benefits.rsa.conditions')
    },
    {
      type: t('pages.caf.benefits.paje.title'),
      description: t('pages.caf.benefits.paje.description'),
      conditions: t('pages.caf.benefits.paje.conditions')
    },
    {
      type: t('pages.caf.benefits.family.title'),
      description: t('pages.caf.benefits.family.description'),
      conditions: t('pages.caf.benefits.family.conditions')
    },
    {
      type: t('pages.caf.benefits.activityBonus.title'),
      description: t('pages.caf.benefits.activityBonus.description'),
      conditions: t('pages.caf.benefits.activityBonus.conditions')
    },
    {
      type: t('pages.caf.benefits.other.title'),
      description: t('pages.caf.benefits.other.description'),
      conditions: t('pages.caf.benefits.other.conditions')
    }
  ];

  return (
    <div className="space-y-8">
      <header>
        <h1 className="text-4xl font-bold font-headline tracking-tight flex items-center gap-3">
          <ShieldQuestion className="text-primary" /> {t('pages.caf.title')}
        </h1>
        <p className="text-muted-foreground mt-2">
          {t('pages.caf.description')}
        </p>
      </header>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 items-start">
        <Card className="lg:col-span-2">
          <CardHeader>
            <CardTitle className="flex items-center gap-2"><ClipboardList /> {t('pages.caf.possibleBenefits')}</CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
              {prestations.map((prestation, index) => (
                <React.Fragment key={prestation.type}>
                  <div className="p-3 rounded-md hover:bg-muted/50 transition-colors">
                    <h3 className="font-semibold text-lg">{prestation.type}</h3>
                    <p className="text-muted-foreground text-sm mt-1">{prestation.description}</p>
                    <p className="text-sm mt-2"><span className="font-semibold">{t('pages.caf.conditions')}:</span> {prestation.conditions}</p>
                  </div>
                  {index < prestations.length - 1 && <Separator />}
                </React.Fragment>
              ))}
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2"><PenSquare /> {t('pages.caf.quarterlyDeclaration.title')}</CardTitle>
            <CardDescription>
                {t('pages.caf.quarterlyDeclaration.description')}
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
             <div className="text-sm text-foreground p-3 bg-muted/50 rounded-lg space-y-2">
                <h4 className="font-semibold text-foreground">📝 {t('pages.caf.quarterlyDeclaration.steps.title')}</h4>
                 <ul className="list-decimal list-inside space-y-2">
                    <li><span className="font-semibold">{t('pages.caf.quarterlyDeclaration.steps.notification.title')}:</span> {t('pages.caf.quarterlyDeclaration.steps.notification.description')}</li>
                    <li><span className="font-semibold">{t('pages.caf.quarterlyDeclaration.steps.login.title')}:</span> {t('pages.caf.quarterlyDeclaration.steps.login.description')}</li>
                    <li><span className="font-semibold">{t('pages.caf.quarterlyDeclaration.steps.declaration.title')}:</span> {t('pages.caf.quarterlyDeclaration.steps.declaration.description')}:
                        <ul className="list-['-_'] list-inside pl-4 mt-1">
                            <li>{t('pages.caf.quarterlyDeclaration.steps.declaration.item1')}</li>
                            <li>{t('pages.caf.quarterlyDeclaration.steps.declaration.item2')}</li>
                            <li>{t('pages.caf.quarterlyDeclaration.steps.declaration.item3')}</li>
                        </ul>
                    </li>
                    <li><span className="font-semibold">{t('pages.caf.quarterlyDeclaration.steps.validation.title')}:</span> {t('pages.caf.quarterlyDeclaration.steps.validation.description')}</li>
                    <li><span className="font-semibold">{t('pages.caf.quarterlyDeclaration.steps.confirmation.title')}:</span> {t('pages.caf.quarterlyDeclaration.steps.confirmation.description')}</li>
                </ul>
            </div>
             <div className="text-sm text-muted-foreground p-3 bg-red-500/10 border border-red-500/20 rounded-lg">
                <h4 className="font-semibold text-destructive">⏰ {t('pages.caf.quarterlyDeclaration.reminder.title')}</h4>
                 <ul className="list-disc list-inside space-y-1">
                    <li>{t('pages.caf.quarterlyDeclaration.reminder.item1')}</li>
                    <li>{t('pages.caf.quarterlyDeclaration.reminder.item2')}</li>
                </ul>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
