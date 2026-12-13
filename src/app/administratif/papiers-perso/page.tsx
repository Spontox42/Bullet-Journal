
"use client";

import { useState, useEffect } from 'react';
import { FileText, Contact, Calendar, KeyRound, HeartPulse, Shield, AlertTriangle } from 'lucide-react';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { getPapiersPersoData, PaperData, getPapiersPersoStorageKey, initialPaperData } from '@/lib/events';
import { useLanguage } from '@/components/LanguageProvider';

export default function PapiersPersoPage() {
  const { t } = useLanguage();
  const [data, setData] = useState<PaperData>(initialPaperData);
  const [hydrated, setHydrated] = useState(false);

  useEffect(() => {
    setData(getPapiersPersoData());
    setHydrated(true);
  }, []);

  useEffect(() => {
    if (hydrated) {
      try {
        localStorage.setItem(getPapiersPersoStorageKey(), JSON.stringify(data));
      } catch (error) {
        console.error("Failed to save to localStorage", error);
      }
    }
  }, [data, hydrated]);

  const handleChange = (section: keyof PaperData, field: string, value: string) => {
    setData(prev => ({
      ...prev,
      [section]: {
        ...prev[section],
        [field]: value
      }
    }));
  };
  
  if (!hydrated) {
      return (
           <div className="space-y-8">
              <header>
                <h1 className="text-4xl font-bold font-headline tracking-tight flex items-center gap-3">
                  <FileText className="text-primary" /> {t('pages.papers.title')}
                </h1>
                <p className="text-muted-foreground mt-2">
                  {t('pages.papers.description')}
                </p>
              </header>
              <div className="text-center py-12 text-muted-foreground">
                <p>{t('common.loading')}</p>
              </div>
            </div>
      )
  }

  return (
    <div className="space-y-8">
      <header>
        <h1 className="text-4xl font-bold font-headline tracking-tight flex items-center gap-3">
          <FileText className="text-primary" /> {t('pages.papers.title')}
        </h1>
        <p className="text-muted-foreground mt-2">
          {t('pages.papers.description')}
        </p>
      </header>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2"><Contact /> {t('pages.papers.idCard')}</CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="space-y-2">
              <Label htmlFor="id-numero">{t('pages.papers.number')}</Label>
              <Input id="id-numero" value={data.identite.numero} onChange={(e) => handleChange('identite', 'numero', e.target.value)} />
            </div>
            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label htmlFor="id-emission">{t('pages.papers.issueDate')}</Label>
                <Input id="id-emission" type="date" value={data.identite.dateEmission} onChange={(e) => handleChange('identite', 'dateEmission', e.target.value)} />
              </div>
              <div className="space-y-2">
                <Label htmlFor="id-expiration">{t('pages.papers.expirationDate')}</Label>
                <Input id="id-expiration" type="date" value={data.identite.dateExpiration} onChange={(e) => handleChange('identite', 'dateExpiration', e.target.value)} />
              </div>
            </div>
             <div className="space-y-2 pt-2">
                <Label>{t('pages.papers.info.title')}</Label>
                <div className="text-sm text-muted-foreground p-3 bg-muted/50 rounded-lg">
                    <ul className="list-disc list-inside space-y-1">
                        <li>{t('pages.papers.info.idCard.item1')}</li>
                        <li>{t('pages.papers.info.idCard.item2')}</li>
                        <li>{t('pages.papers.info.idCard.item3')}</li>
                    </ul>
                </div>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2"><Contact /> {t('pages.papers.passport')}</CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="space-y-2">
              <Label htmlFor="pass-numero">{t('pages.papers.number')}</Label>
              <Input id="pass-numero" value={data.passeport.numero} onChange={(e) => handleChange('passeport', 'numero', e.target.value)} />
            </div>
            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label htmlFor="pass-emission">{t('pages.papers.issueDate')}</Label>
                <Input id="pass-emission" type="date" value={data.passeport.dateEmission} onChange={(e) => handleChange('passeport', 'dateEmission', e.target.value)} />
              </div>
              <div className="space-y-2">
                <Label htmlFor="pass-expiration">{t('pages.papers.expirationDate')}</Label>
                <Input id="pass-expiration" type="date" value={data.passeport.dateExpiration} onChange={(e) => handleChange('passeport', 'dateExpiration', e.target.value)} />
              </div>
            </div>
            <div className="space-y-2 pt-2">
                <Label>{t('pages.papers.info.title')}</Label>
                <div className="text-sm text-muted-foreground p-3 bg-muted/50 rounded-lg min-h-[100px]">
                    <ul className="list-disc list-inside space-y-1">
                        <li>{t('pages.papers.info.passport.item1')}</li>
                        <li>{t('pages.papers.info.passport.item2')}</li>
                        <li>{t('pages.papers.info.passport.item3')}</li>
                    </ul>
                </div>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2"><KeyRound /> {t('pages.papers.driversLicense')}</CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="grid grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label htmlFor="permis-numero">{t('pages.papers.number')}</Label>
                  <Input id="permis-numero" value={data.permis.numero} onChange={(e) => handleChange('permis', 'numero', e.target.value)} />
                </div>
                 <div className="space-y-2">
                    <Label htmlFor="permis-points">{t('pages.papers.points')}</Label>
                    <Input id="permis-points" type="number" value={data.permis.nbPoints} onChange={(e) => handleChange('permis', 'nbPoints', e.target.value)} />
                </div>
            </div>
             <div className="space-y-2">
                <Label htmlFor="permis-obtention">{t('pages.papers.obtentionDate')}</Label>
                <Input id="permis-obtention" type="date" value={data.permis.dateObtention} onChange={(e) => handleChange('permis', 'dateObtention', e.target.value)} />
              </div>
             <div className="space-y-2">
              <Label htmlFor="permis-categories">{t('pages.papers.categories')}</Label>
              <Input id="permis-categories" value={data.permis.categories} onChange={(e) => handleChange('permis', 'categories', e.target.value)} placeholder={t('pages.papers.exampleCategories')} />
            </div>
            <div className="space-y-2 pt-2">
                <Label>{t('pages.papers.info.title')}</Label>
                <div className="text-sm text-muted-foreground p-3 bg-muted/50 rounded-lg min-h-[70px]">
                     <ul className="list-disc list-inside space-y-1">
                        <li>{t('pages.papers.info.driversLicense.item1')}</li>
                        <li>{t('pages.papers.info.driversLicense.item2')}</li>
                        <li>{t('pages.papers.info.driversLicense.item3')}</li>
                    </ul>
                </div>
            </div>
          </CardContent>
        </Card>
        
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2"><HeartPulse /> {t('pages.papers.healthCard')}</CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="space-y-2">
              <Label htmlFor="vitale-numero">{t('pages.papers.socialSecurityNumber')}</Label>
              <Input id="vitale-numero" value={data.vitale.numero} onChange={(e) => handleChange('vitale', 'numero', e.target.value)} />
            </div>
            <div className="space-y-2 pt-2">
                <Label>{t('pages.papers.info.title')}</Label>
                <div className="text-sm text-muted-foreground p-3 bg-muted/50 rounded-lg min-h-[50px]">
                    <ul className="list-disc list-inside space-y-1">
                        <li>{t('pages.papers.info.healthCard.item1')}</li>
                        <li>{t('pages.papers.info.healthCard.item2')}</li>
                        <li>{t('pages.papers.info.healthCard.item3')}</li>
                    </ul>
                </div>
            </div>
          </CardContent>
        </Card>
        
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2"><Shield /> {t('pages.papers.healthInsurance')}</CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
             <div className="space-y-2">
              <Label htmlFor="mutuelle-nom">{t('pages.papers.insuranceName')}</Label>
              <Input id="mutuelle-nom" value={data.mutuelle.nom} onChange={(e) => handleChange('mutuelle', 'nom', e.target.value)} />
            </div>
            <div className="space-y-2">
              <Label htmlFor="mutuelle-adherent">{t('pages.papers.memberNumber')}</Label>
              <Input id="mutuelle-adherent" value={data.mutuelle.numeroAdherent} onChange={(e) => handleChange('mutuelle', 'numeroAdherent', e.target.value)} />
            </div>
            <div className="space-y-2">
                <Label htmlFor="mutuelle-validite">{t('pages.papers.validityDate')}</Label>
                <Input id="mutuelle-validite" type="date" value={data.mutuelle.validite} onChange={(e) => handleChange('mutuelle', 'validite', e.target.value)} />
            </div>
            <div className="space-y-2 pt-2">
                <Label>{t('pages.papers.info.title')}</Label>
                <div className="text-sm text-muted-foreground p-3 bg-muted/50 rounded-lg min-h-[70px]">
                   <ul className="list-disc list-inside space-y-1">
                        <li>{t('pages.papers.info.healthInsurance.item1')}</li>
                        <li>{t('pages.papers.info.healthInsurance.item2')}</li>
                        <li>{t('pages.papers.info.healthInsurance.item3')}</li>
                        <li>{t('pages.papers.info.healthInsurance.item4')}</li>
                    </ul>
                </div>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
