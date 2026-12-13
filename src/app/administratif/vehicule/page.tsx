"use client";

import { useState, useEffect } from 'react';
import { Car, Wrench, Shield, FileText, AlertTriangle, Hammer, Calendar, Info, MapPin } from 'lucide-react';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { useLanguage } from '@/components/LanguageProvider';

interface VehiculeData {
  immatriculation: string;
  controleTechnique: {
    date: string;
    resultat: string;
  };
  assurance: {
    compagnie: string;
    numeroContrat: string;
    dateEcheance: string;
    priseEnCharge: string;
  };
  carteGrise: {
    numeroFormule: string;
    date: string;
    adresse: string;
  };
  entretien: {
    notes: string;
  };
  sinistre: {
    notes: string;
  };
}

const getLocalStorageKey = () => 'vehicule_data_v2';

const initialData: VehiculeData = {
  immatriculation: '',
  controleTechnique: {
    date: '',
    resultat: ''
  },
  assurance: {
    compagnie: '',
    numeroContrat: '',
    dateEcheance: '',
    priseEnCharge: '',
  },
  carteGrise: {
    numeroFormule: '',
    date: '',
    adresse: '',
  },
  entretien: {
    notes: ''
  },
  sinistre: {
    notes: ''
  }
};

export default function VehiculePage() {
  const { t } = useLanguage();
  const [data, setData] = useState<VehiculeData>(initialData);
  const [hydrated, setHydrated] = useState(false);
  
  const entretienData = [
    { entretien: t('pages.vehicle.maintenance.items.oilChange.task'), frequence: t('pages.vehicle.maintenance.items.oilChange.frequency'), notes: t('pages.vehicle.maintenance.items.oilChange.notes') },
    { entretien: t('pages.vehicle.maintenance.items.oilFilter.task'), frequence: t('pages.vehicle.maintenance.items.oilFilter.frequency'), notes: t('pages.vehicle.maintenance.items.oilFilter.notes') },
    { entretien: t('pages.vehicle.maintenance.items.airFilter.task'), frequence: t('pages.vehicle.maintenance.items.airFilter.frequency'), notes: t('pages.vehicle.maintenance.items.airFilter.notes') },
    { entretien: t('pages.vehicle.maintenance.items.cabinFilter.task'), frequence: t('pages.vehicle.maintenance.items.cabinFilter.frequency'), notes: t('pages.vehicle.maintenance.items.cabinFilter.notes') },
    { entretien: t('pages.vehicle.maintenance.items.brakeFluid.task'), frequence: t('pages.vehicle.maintenance.items.brakeFluid.frequency'), notes: t('pages.vehicle.maintenance.items.brakeFluid.notes') },
    { entretien: t('pages.vehicle.maintenance.items.coolant.task'), frequence: t('pages.vehicle.maintenance.items.coolant.frequency'), notes: t('pages.vehicle.maintenance.items.coolant.notes') },
    { entretien: t('pages.vehicle.maintenance.items.washerFluid.task'), frequence: t('pages.vehicle.maintenance.items.washerFluid.frequency'), notes: t('pages.vehicle.maintenance.items.washerFluid.notes') },
    { entretien: t('pages.vehicle.maintenance.items.wipers.task'), frequence: t('pages.vehicle.maintenance.items.wipers.frequency'), notes: t('pages.vehicle.maintenance.items.wipers.notes') },
    { entretien: t('pages.vehicle.maintenance.items.tires.task'), frequence: t('pages.vehicle.maintenance.items.tires.frequency'), notes: t('pages.vehicle.maintenance.items.tires.notes') },
    { entretien: t('pages.vehicle.maintenance.items.brakes.task'), frequence: t('pages.vehicle.maintenance.items.brakes.frequency'), notes: t('pages.vehicle.maintenance.items.brakes.notes') },
  ];

  useEffect(() => {
    try {
      const savedData = localStorage.getItem(getLocalStorageKey());
      if (savedData) {
        const parsed = JSON.parse(savedData);
        // Deep merge to avoid issues with new fields
        const mergedData = JSON.parse(JSON.stringify(initialData));
        for (const section in mergedData) {
          if (parsed[section]) {
            Object.assign(mergedData[section as keyof VehiculeData], parsed[section]);
          }
        }
        setData(mergedData);
      }
    } catch (error) {
      console.error("Failed to load vehicle data", error);
    }
    setHydrated(true);
  }, []);

  useEffect(() => {
    if (hydrated) {
      try {
        localStorage.setItem(getLocalStorageKey(), JSON.stringify(data));
      } catch (error) {
        console.error("Failed to save vehicle data", error);
      }
    }
  }, [data, hydrated]);

  const handleChange = (section: keyof VehiculeData | 'root', field: string, value: string) => {
    if (section === 'root') {
      setData(prev => ({ ...prev, [field]: value }));
    } else {
      setData(prev => ({
        ...prev,
        [section]: {
          ...prev[section as keyof Omit<VehiculeData, 'immatriculation'>],
          [field]: value
        }
      }));
    }
  };

  if (!hydrated) {
    return (
      <div className="space-y-8">
        <header>
            <h1 className="text-4xl font-bold font-headline tracking-tight flex items-center gap-3">
            <Car className="text-primary" /> {t('pages.vehicle.title')}
            </h1>
            <p className="text-muted-foreground mt-2">
            {t('pages.vehicle.description')}
            </p>
        </header>
        <div className="text-center py-12 text-muted-foreground">{t('pages.vehicle.loading')}</div>
      </div>
    );
  }

  return (
    <div className="space-y-8">
      <header>
        <h1 className="text-4xl font-bold font-headline tracking-tight flex items-center gap-3">
          <Car className="text-primary" /> {t('pages.vehicle.title')}
        </h1>
        <p className="text-muted-foreground mt-2">
          {t('pages.vehicle.description')}
        </p>
      </header>

      <Card>
        <CardHeader>
            <CardTitle>{t('pages.vehicle.registrationPlate')}</CardTitle>
        </CardHeader>
        <CardContent>
            <Label htmlFor="immatriculation" className="sr-only">{t('pages.vehicle.registrationPlate')}</Label>
            <Input 
                id="immatriculation" 
                placeholder={t('pages.vehicle.platePlaceholder')} 
                value={data.immatriculation}
                onChange={(e) => handleChange('root', 'immatriculation', e.target.value)}
                className="text-lg font-mono tracking-widest text-center w-full max-w-xs mx-auto"
            />
        </CardContent>
      </Card>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2"><Wrench /> {t('pages.vehicle.technicalInspection.title')}</CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div>
              <Label htmlFor="ct-date">{t('pages.vehicle.technicalInspection.lastInspection')}</Label>
              <Input id="ct-date" type="date" value={data.controleTechnique.date} onChange={e => handleChange('controleTechnique', 'date', e.target.value)} />
            </div>
            <div>
              <Label htmlFor="ct-resultat">{t('pages.vehicle.technicalInspection.result')}</Label>
              <Input id="ct-resultat" placeholder={t('pages.vehicle.technicalInspection.resultPlaceholder')} value={data.controleTechnique.resultat} onChange={e => handleChange('controleTechnique', 'resultat', e.target.value)} />
            </div>
             <div className="space-y-2 pt-2">
                <Label className="flex items-center gap-1"><Info className="size-4" />Info</Label>
                <div className="text-sm text-muted-foreground p-3 bg-muted/50 rounded-lg">
                    <ul className="list-disc list-inside">
                        <li>{t('pages.vehicle.technicalInspection.info')}</li>
                    </ul>
                </div>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2"><Shield /> {t('pages.vehicle.insurance.title')}</CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div>
              <Label htmlFor="assurance-compagnie">{t('pages.vehicle.insurance.company')}</Label>
              <Input id="assurance-compagnie" value={data.assurance.compagnie} onChange={e => handleChange('assurance', 'compagnie', e.target.value)} />
            </div>
            <div>
              <Label htmlFor="assurance-contrat">{t('pages.vehicle.insurance.contractNumber')}</Label>
              <Input id="assurance-contrat" value={data.assurance.numeroContrat} onChange={e => handleChange('assurance', 'numeroContrat', e.target.value)} />
            </div>
            <div>
              <Label htmlFor="assurance-prise-en-charge">{t('pages.vehicle.insurance.coverage')}</Label>
              <Input id="assurance-prise-en-charge" placeholder={t('pages.vehicle.insurance.coveragePlaceholder')} value={data.assurance.priseEnCharge} onChange={e => handleChange('assurance', 'priseEnCharge', e.target.value)} />
            </div>
            <div>
              <Label htmlFor="assurance-echeance">{t('pages.vehicle.insurance.expiryDate')}</Label>
              <Input id="assurance-echeance" type="date" value={data.assurance.dateEcheance} onChange={e => handleChange('assurance', 'dateEcheance', e.target.value)} />
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2"><FileText /> {t('pages.vehicle.registrationCard.title')}</CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div>
              <Label htmlFor="cg-numero">{t('pages.vehicle.registrationCard.formNumber')}</Label>
              <Input id="cg-numero" value={data.carteGrise.numeroFormule} onChange={e => handleChange('carteGrise', 'numeroFormule', e.target.value)} />
            </div>
            <div>
              <Label htmlFor="cg-date">{t('pages.vehicle.registrationCard.certificateDate')}</Label>
              <Input id="cg-date" type="date" value={data.carteGrise.date} onChange={e => handleChange('carteGrise', 'date', e.target.value)} />
            </div>
            <div>
              <Label htmlFor="cg-adresse" className="flex items-center gap-2"><MapPin className="size-4" /> {t('pages.vehicle.registrationCard.address')}</Label>
              <Textarea id="cg-adresse" value={data.carteGrise.adresse} onChange={e => handleChange('carteGrise', 'adresse', e.target.value)} />
            </div>
            <div className="space-y-2 pt-2">
                <Label className="flex items-center gap-1"><Info className="size-4" />Info</Label>
                <div className="text-sm text-muted-foreground p-3 bg-muted/50 rounded-lg">
                    <ul className="list-disc list-inside">
                        <li>{t('pages.vehicle.registrationCard.info')}</li>
                    </ul>
                </div>
            </div>
          </CardContent>
        </Card>
        
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2"><Hammer /> {t('pages.vehicle.maintenance.title')}</CardTitle>
            <CardDescription>{t('pages.vehicle.maintenance.description')}</CardDescription>
          </CardHeader>
          <CardContent>
            <Textarea 
                placeholder={t('pages.vehicle.maintenance.notesPlaceholder')}
                rows={6}
                value={data.entretien.notes}
                onChange={e => handleChange('entretien', 'notes', e.target.value)}
            />
             <div className="space-y-2 pt-4">
                <Label className="flex items-center gap-1"><Info className="size-4" />{t('pages.vehicle.maintenance.infoTitle')}</Label>
                 <div className="text-sm text-muted-foreground p-3 bg-muted/50 rounded-lg space-y-2">
                    {entretienData.map(item => (
                        <div key={item.entretien}>
                            <h4 className="font-semibold text-foreground">{item.entretien}</h4>
                            <p><span className="font-medium">Fréquence :</span> {item.frequence}</p>
                            <p><span className="font-medium">Notes :</span> {item.notes}</p>
                        </div>
                    ))}
                </div>
            </div>
          </CardContent>
        </Card>

        <Card className="lg:col-span-2">
          <CardHeader>
            <CardTitle className="flex items-center gap-2"><AlertTriangle /> {t('pages.vehicle.claims.title')}</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-sm text-muted-foreground p-3 bg-muted/50 rounded-lg space-y-4">
                <div>
                  <h4 className="font-semibold text-foreground mb-2">{t('pages.vehicle.claims.insuranceDeclaration.title')}</h4>
                  <ul className="list-disc list-inside space-y-1">
                      <li>{t('pages.vehicle.claims.insuranceDeclaration.item1')}</li>
                      <li>{t('pages.vehicle.claims.insuranceDeclaration.item2')}</li>
                      <li>{t('pages.vehicle.claims.insuranceDeclaration.item3')}</li>
                      <li>{t('pages.vehicle.claims.insuranceDeclaration.item4')}</li>
                  </ul>
                </div>
                 <div>
                  <h4 className="font-semibold text-foreground mb-2">{t('pages.vehicle.claims.expertise.title')}</h4>
                  <ul className="list-disc list-inside space-y-1">
                      <li>{t('pages.vehicle.claims.expertise.item1')}</li>
                      <li>{t('pages.vehicle.claims.expertise.item2')}</li>
                      <li>{t('pages.vehicle.claims.expertise.item3')}</li>
                  </ul>
                </div>
                 <div>
                  <h4 className="font-semibold text-foreground mb-2">{t('pages.vehicle.claims.compensation.title')}</h4>
                  <ul className="list-disc list-inside space-y-1">
                      <li>{t('pages.vehicle.claims.compensation.item1')}</li>
                      <li>{t('pages.vehicle.claims.compensation.item2')}</li>
                  </ul>
                </div>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
