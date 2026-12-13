"use client";

import React, { useState, useEffect } from 'react';
import { PackageOpen, FileSignature, Clock, Users, School, Mail, ClipboardCheck, Camera } from 'lucide-react';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Separator } from '@/components/ui/separator';
import { Checkbox } from '@/components/ui/checkbox';
import { Label } from '@/components/ui/label';
import { useLanguage } from '@/components/LanguageProvider';

const getLocalStorageKey = () => 'demenagement_checklist_v1';

export default function DemenagementPage() {
    const { t } = useLanguage();
    const [checkedItems, setCheckedItems] = useState<Record<string, boolean>>({});
    const [hydrated, setHydrated] = useState(false);

    const contrats = [
        { id: 'contrat-elec', service: t('pages.moving.contracts.electricity.service'), action: t('pages.moving.contracts.electricity.action'), delai: t('pages.moving.contracts.electricity.delay'), notes: t('pages.moving.contracts.electricity.notes') },
        { id: 'contrat-eau', service: t('pages.moving.contracts.water.service'), action: t('pages.moving.contracts.water.action'), delai: t('pages.moving.contracts.water.delay'), notes: t('pages.moving.contracts.water.notes') },
        { id: 'contrat-internet', service: t('pages.moving.contracts.internet.service'), action: t('pages.moving.contracts.internet.action'), delai: t('pages.moving.contracts.internet.delay'), notes: t('pages.moving.contracts.internet.notes') },
        { id: 'contrat-assurance', service: t('pages.moving.contracts.insurance.service'), action: t('pages.moving.contracts.insurance.action'), delai: t('pages.moving.contracts.insurance.delay'), notes: t('pages.moving.contracts.insurance.notes') },
        { id: 'contrat-mutuelle', service: t('pages.moving.contracts.healthInsurance.service'), action: t('pages.moving.contracts.healthInsurance.action'), delai: t('pages.moving.contracts.healthInsurance.delay'), notes: t('pages.moving.contracts.healthInsurance.notes') },
        { id: 'contrat-banque', service: t('pages.moving.contracts.bank.service'), action: t('pages.moving.contracts.bank.action'), delai: t('pages.moving.contracts.bank.delay'), notes: t('pages.moving.contracts.bank.notes') },
    ];

    const demarches = [
        { id: 'demarche-caf', text: t('pages.moving.procedures.caf'), icon: <Users /> },
        { id: 'demarche-impots', text: t('pages.moving.procedures.taxes'), icon: <FileSignature /> },
        { id: 'demarche-secu', text: t('pages.moving.procedures.socialSecurity'), icon: <Users /> },
        { id: 'demarche-ecole', text: t('pages.moving.procedures.school'), icon: <School /> },
        { id: 'demarche-poste', text: t('pages.moving.procedures.post'), icon: <Mail /> },
    ];

    const pendantDemarches = [
        { id: 'pendant-releve', text: t('pages.moving.duringProcedures.meterReading'), icon: <Camera /> },
        { id: 'pendant-edl', text: t('pages.moving.duringProcedures.inventory'), icon: <ClipboardCheck /> },
        { id: 'pendant-dossier', text: t('pages.moving.duringProcedures.file'), icon: <FileSignature /> },
    ];

    useEffect(() => {
        try {
            const savedState = localStorage.getItem(getLocalStorageKey());
            if (savedState) {
                setCheckedItems(JSON.parse(savedState));
            }
        } catch (error) {
            console.error("Failed to load checklist state", error);
        }
        setHydrated(true);
    }, []);

    useEffect(() => {
        if (hydrated) {
            try {
                localStorage.setItem(getLocalStorageKey(), JSON.stringify(checkedItems));
            } catch (error) {
                console.error("Failed to save checklist state", error);
            }
        }
    }, [checkedItems, hydrated]);

    const handleCheckChange = (id: string, checked: boolean) => {
        setCheckedItems(prev => ({ ...prev, [id]: checked }));
    };

  if (!hydrated) {
      return (
        <div className="space-y-8">
            <header>
                <h1 className="text-4xl font-bold font-headline tracking-tight flex items-center gap-3">
                <PackageOpen className="text-primary" /> {t('pages.moving.title')}
                </h1>
                <p className="text-muted-foreground mt-2">
                {t('pages.moving.description')}
                </p>
            </header>
            <div className="text-center py-12 text-muted-foreground">{t('pages.moving.loading')}</div>
        </div>
      );
  }

  return (
    <div className="space-y-8">
      <header>
        <h1 className="text-4xl font-bold font-headline tracking-tight flex items-center gap-3">
          <PackageOpen className="text-primary" /> {t('pages.moving.title')}
        </h1>
        <p className="text-muted-foreground mt-2">
          {t('pages.moving.description')}
        </p>
      </header>
      
      <div className="space-y-8">
        <Card>
            <CardHeader>
                <CardTitle className="font-headline text-2xl tracking-wide">{t('pages.moving.beforeTitle')}</CardTitle>
            </CardHeader>
            <CardContent className="space-y-6">
                <div>
                    <h3 className="font-semibold text-lg flex items-center gap-2 mb-4"><FileSignature /> {t('pages.moving.contractsTitle')}</h3>
                    <div className="space-y-4">
                        {contrats.map((c) => (
                           <div key={c.id} className="p-3 rounded-md bg-muted/50 flex items-start gap-4">
                                <Checkbox 
                                    id={c.id} 
                                    checked={checkedItems[c.id] || false}
                                    onCheckedChange={(checked) => handleCheckChange(c.id, checked as boolean)}
                                    className="mt-1"
                                />
                                <div className="grid gap-1">
                                    <Label htmlFor={c.id} className="font-semibold cursor-pointer">{c.service}</Label>
                                    <p className="text-sm text-muted-foreground">{c.action}</p>
                                    <p className="text-sm mt-2"><span className="font-semibold flex items-center gap-1"><Clock className="size-3"/>Délai recommandé :</span> {c.delai}</p>
                                    <p className="text-sm mt-1"><span className="font-semibold">Notes :</span> {c.notes}</p>
                                </div>
                            </div>
                        ))}
                    </div>
                </div>

                <Separator />

                <div>
                    <h3 className="font-semibold text-lg flex items-center gap-2 mb-4"><Users /> {t('pages.moving.otherAdminTitle')}</h3>
                    <ul className="space-y-3">
                        {demarches.map((d) => (
                            <li key={d.id} className="flex items-center gap-3">
                                 <Checkbox 
                                    id={d.id} 
                                    checked={checkedItems[d.id] || false}
                                    onCheckedChange={(checked) => handleCheckChange(d.id, checked as boolean)}
                                />
                                <Label htmlFor={d.id} className="flex items-start gap-2 cursor-pointer">
                                    <span className="text-primary mt-1">{d.icon}</span>
                                    <span>{d.text}</span>
                                </Label>
                            </li>
                        ))}
                    </ul>
                </div>
            </CardContent>
        </Card>

         <Card>
            <CardHeader>
                <CardTitle className="font-headline text-2xl tracking-wide">{t('pages.moving.duringTitle')}</CardTitle>
            </CardHeader>
            <CardContent>
                <ul className="space-y-3">
                    {pendantDemarches.map((d) => (
                         <li key={d.id} className="flex items-center gap-3">
                             <Checkbox 
                                id={d.id} 
                                checked={checkedItems[d.id] || false}
                                onCheckedChange={(checked) => handleCheckChange(d.id, checked as boolean)}
                            />
                            <Label htmlFor={d.id} className="flex items-start gap-2 cursor-pointer">
                                <span className="text-primary mt-1">{d.icon}</span>
                                <span>{d.text}</span>
                            </Label>
                        </li>
                    ))}
                </ul>
            </CardContent>
        </Card>
      </div>
    </div>
  );
}
