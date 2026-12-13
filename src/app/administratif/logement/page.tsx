"use client";

import { useState, useEffect } from 'react';
import { Building, FileText, Shield, Wifi, Info } from 'lucide-react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { useLanguage } from '@/components/LanguageProvider';

interface LogementData {
  contrats: {
    electriciteFournisseur: string;
    electriciteContrat: string;
    electriciteMontant: string;
    gazFournisseur: string;
    gazContrat: string;
    gazMontant: string;
    eauFournisseur: string;
    eauContrat: string;
    eauMontant: string;
  };
  assurance: {
    assureur: string;
    contrat: string;
    garanties: string;
    echeance: string;
    montant: string;
  };
  internet: {
    fournisseur: string;
    contrat: string;
    montant: string;
  };
}

const getLocalStorageKey = () => 'logement_data_v2';

const initialData: LogementData = {
  contrats: {
    electriciteFournisseur: '',
    electriciteContrat: '',
    electriciteMontant: '',
    gazFournisseur: '',
    gazContrat: '',
    gazMontant: '',
    eauFournisseur: '',
    eauContrat: '',
    eauMontant: '',
  },
  assurance: {
    assureur: '',
    contrat: '',
    garanties: '',
    echeance: '',
    montant: '',
  },
  internet: {
    fournisseur: '',
    contrat: '',
    montant: '',
  },
};

export default function LogementPage() {
  const { t } = useLanguage();
  const [data, setData] = useState<LogementData>(initialData);
  const [hydrated, setHydrated] = useState(false);

  useEffect(() => {
    try {
      const savedData = localStorage.getItem(getLocalStorageKey());
      if (savedData) {
        const parsed = JSON.parse(savedData);
        const mergedData = JSON.parse(JSON.stringify(initialData));
        for (const section in mergedData) {
            if(parsed[section]) {
                Object.assign(mergedData[section as keyof LogementData], parsed[section]);
            }
        }
        setData(mergedData);
      }
    } catch (error) {
      console.error("Failed to load logement data", error);
    }
    setHydrated(true);
  }, []);

  useEffect(() => {
    if (hydrated) {
      try {
        localStorage.setItem(getLocalStorageKey(), JSON.stringify(data));
      } catch (error) {
        console.error("Failed to save logement data", error);
      }
    }
  }, [data, hydrated]);

  const handleChange = (section: keyof LogementData, field: string, value: string) => {
    setData(prev => ({
      ...prev,
      [section]: {
        ...prev[section],
        [field]: value
      }
    }));
  };
  
   const handleAmountChange = (section: keyof LogementData, field: string, value: string) => {
    const cleanValue = value.replace(/[^0-9,.]/g, '').replace(',', '.');
    handleChange(section, field, cleanValue);
  };

  if (!hydrated) {
    return (
      <div className="space-y-8">
        <header>
          <h1 className="text-4xl font-bold font-headline tracking-tight flex items-center gap-3">
            <Building className="text-primary" /> {t('pages.housing.title')}
          </h1>
          <p className="text-muted-foreground mt-2">
            {t('pages.housing.description')}
          </p>
        </header>
        <div className="text-center py-12 text-muted-foreground">
          <p>{t('pages.housing.loading')}</p>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-8">
      <header>
        <h1 className="text-4xl font-bold font-headline tracking-tight flex items-center gap-3">
          <Building className="text-primary" /> {t('pages.housing.title')}
        </h1>
        <p className="text-muted-foreground mt-2">
          {t('pages.housing.description')}
        </p>
      </header>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2"><FileText /> {t('pages.housing.contracts.title')}</CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="space-y-2 p-3 border rounded-md">
                <h3 className="font-medium text-sm">{t('pages.housing.contracts.electricity')}</h3>
                <Label htmlFor="elec-fournisseur">{t('pages.housing.contracts.provider')}</Label>
                <Input id="elec-fournisseur" value={data.contrats.electriciteFournisseur} onChange={e => handleChange('contrats', 'electriciteFournisseur', e.target.value)} />
                <Label htmlFor="elec-contrat">{t('pages.housing.contracts.contractNumber')}</Label>
                <Input id="elec-contrat" value={data.contrats.electriciteContrat} onChange={e => handleChange('contrats', 'electriciteContrat', e.target.value)} />
                <Label htmlFor="elec-montant">{t('pages.housing.contracts.annualAmount')}</Label>
                <Input id="elec-montant" type="text" inputMode='decimal' value={data.contrats.electriciteMontant} onChange={e => handleAmountChange('contrats', 'electriciteMontant', e.target.value)} />
            </div>
            <div className="space-y-2 p-3 border rounded-md">
                <h3 className="font-medium text-sm">{t('pages.housing.contracts.gas')}</h3>
                <Label htmlFor="gaz-fournisseur">{t('pages.housing.contracts.provider')}</Label>
                <Input id="gaz-fournisseur" value={data.contrats.gazFournisseur} onChange={e => handleChange('contrats', 'gazFournisseur', e.target.value)} />
                <Label htmlFor="gaz-contrat">{t('pages.housing.contracts.contractNumber')}</Label>
                <Input id="gaz-contrat" value={data.contrats.gazContrat} onChange={e => handleChange('contrats', 'gazContrat', e.target.value)} />
                 <Label htmlFor="gaz-montant">{t('pages.housing.contracts.annualAmount')}</Label>
                <Input id="gaz-montant" type="text" inputMode='decimal' value={data.contrats.gazMontant} onChange={e => handleAmountChange('contrats', 'gazMontant', e.target.value)} />
            </div>
             <div className="space-y-2 p-3 border rounded-md">
                <h3 className="font-medium text-sm">{t('pages.housing.contracts.water')}</h3>
                <Label htmlFor="eau-fournisseur">{t('pages.housing.contracts.provider')}</Label>
                <Input id="eau-fournisseur" value={data.contrats.eauFournisseur} onChange={e => handleChange('contrats', 'eauFournisseur', e.target.value)} />
                <Label htmlFor="eau-contrat">{t('pages.housing.contracts.contractNumber')}</Label>
                <Input id="eau-contrat" value={data.contrats.eauContrat} onChange={e => handleChange('contrats', 'eauContrat', e.target.value)} />
                 <Label htmlFor="eau-montant">{t('pages.housing.contracts.annualAmount')}</Label>
                <Input id="eau-montant" type="text" inputMode='decimal' value={data.contrats.eauMontant} onChange={e => handleAmountChange('contrats', 'eauMontant', e.target.value)} />
            </div>
             <div className="space-y-2 pt-2">
                <Label className="flex items-center gap-1"><Info className="size-4" />{t('pages.housing.info.title')}</Label>
                <div className="text-sm text-muted-foreground p-3 bg-muted/50 rounded-lg space-y-4">
                  <div>
                    <h4 className="font-semibold text-foreground mb-2">{t('pages.housing.info.openContract.title')}</h4>
                    <ul className="list-disc list-inside space-y-1">
                        <li>{t('pages.housing.info.openContract.item1')}</li>
                        <li>{t('pages.housing.info.openContract.item2')}</li>
                        <li>{t('pages.housing.info.openContract.item3')}</li>
                        <li><span className="font-semibold">{t('pages.housing.info.openContract.item4')}</span></li>
                        <li><span className="font-semibold">{t('pages.housing.info.openContract.item5')}</span></li>
                    </ul>
                  </div>
                   <div>
                    <h4 className="font-semibold text-foreground mb-2">{t('pages.housing.info.cancelContract.title')}</h4>
                    <ul className="list-disc list-inside space-y-1">
                        <li>{t('pages.housing.info.cancelContract.item1')}</li>
                        <li>{t('pages.housing.info.cancelContract.item2')}</li>
                        <li>{t('pages.housing.info.cancelContract.item3')}</li>
                        <li><span className="font-semibold">{t('pages.housing.info.cancelContract.item4')}</span></li>
                    </ul>
                  </div>
                   <div>
                    <h4 className="font-semibold text-foreground mb-2">{t('pages.housing.info.whenToDoIt.title')}</h4>
                    <ul className="list-disc list-inside space-y-1">
                      <li>{t('pages.housing.info.whenToDoIt.cancellation')}</li>
                      <li>{t('pages.housing.info.whenToDoIt.subscription')}</li>
                    </ul>
                  </div>
                </div>
            </div>
          </CardContent>
        </Card>

        <div className="space-y-6">
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2"><Shield /> {t('pages.housing.insurance.title')}</CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <div>
                  <Label htmlFor="assurance-assureur">{t('pages.housing.insurance.insurer')}</Label>
                  <Input id="assurance-assureur" value={data.assurance.assureur} onChange={e => handleChange('assurance', 'assureur', e.target.value)} />
                </div>
                <div>
                  <Label htmlFor="assurance-contrat">{t('pages.housing.insurance.contractNumber')}</Label>
                  <Input id="assurance-contrat" value={data.assurance.contrat} onChange={e => handleChange('assurance', 'contrat', e.target.value)} />
                </div>
                <div>
                  <Label htmlFor="assurance-garanties">{t('pages.housing.insurance.mainGuarantees')}</Label>
                  <Input id="assurance-garanties" value={data.assurance.garanties} onChange={e => handleChange('assurance', 'garanties', e.target.value)} placeholder={t('pages.housing.insurance.exampleGuarantees')} />
                </div>
                <div>
                  <Label htmlFor="assurance-echeance">{t('pages.housing.insurance.expiryDate')}</Label>
                  <Input id="assurance-echeance" type="date" value={data.assurance.echeance} onChange={e => handleChange('assurance', 'echeance', e.target.value)} />
                </div>
                 <div>
                  <Label htmlFor="assurance-montant">{t('pages.housing.insurance.annualAmount')}</Label>
                  <Input id="assurance-montant" type="text" inputMode='decimal' value={data.assurance.montant} onChange={e => handleAmountChange('assurance', 'montant', e.target.value)} />
                </div>
                 <div className="space-y-2 pt-2">
                    <Label className="flex items-center gap-1"><Info className="size-4" />{t('pages.housing.info.title')}</Label>
                    <div className="text-sm text-muted-foreground p-3 bg-muted/50 rounded-lg space-y-4">
                        <div>
                            <h4 className="font-semibold text-foreground mb-2">{t('pages.housing.info.openContract.title')}</h4>
                            <ul className="list-disc list-inside space-y-1">
                                <li>{t('pages.housing.info.claim.item1')}</li>
                                <li>{t('pages.housing.info.claim.item2')}</li>
                                <li>{t('pages.housing.info.claim.item3')}</li>
                                <li>{t('pages.housing.info.claim.item4')}</li>
                                <li>{t('pages.housing.info.claim.item5')}</li>
                            </ul>
                        </div>
                        <div>
                            <h4 className="font-semibold text-foreground mb-2">{t('pages.housing.info.claim.title')}</h4>
                            <ul className="list-disc list-inside space-y-1">
                                <li>{t('pages.housing.info.claim.item1')}</li>
                                <li>{t('pages.housing.info.claim.item2')}</li>
                                <li>{t('pages.housing.info.claim.item3')}</li>
                                <li>{t('pages.housing.info.claim.item4')}</li>
                                <li>{t('pages.housing.info.claim.item5')}</li>
                            </ul>
                        </div>
                    </div>
                </div>
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2"><Wifi /> {t('pages.housing.internet.title')}</CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <div>
                  <Label htmlFor="internet-fournisseur">{t('pages.housing.internet.provider')}</Label>
                  <Input id="internet-fournisseur" value={data.internet.fournisseur} onChange={e => handleChange('internet', 'fournisseur', e.target.value)} />
                </div>
                <div>
                  <Label htmlFor="internet-contrat">{t('pages.housing.internet.contractNumber')}</Label>
                  <Input id="internet-contrat" value={data.internet.contrat} onChange={e => handleChange('internet', 'contrat', e.target.value)} />
                </div>
                 <div>
                  <Label htmlFor="internet-montant">{t('pages.housing.internet.annualAmount')}</Label>
                  <Input id="internet-montant" type="text" inputMode='decimal' value={data.internet.montant} onChange={e => handleAmountChange('internet', 'montant', e.target.value)} />
                </div>
                 <div className="space-y-2 pt-2">
                    <Label className="flex items-center gap-1"><Info className="size-4" />{t('pages.housing.info.title')}</Label>
                    <div className="text-sm text-muted-foreground p-3 bg-muted/50 rounded-lg space-y-4">
                        <div>
                            <h4 className="font-semibold text-foreground mb-2">{t('pages.housing.info.subscribe.title')}</h4>
                            <ul className="list-disc list-inside space-y-1">
                                <li>{t('pages.housing.info.subscribe.item1')}</li>
                                <li>{t('pages.housing.info.subscribe.item2')}</li>
                                <li>{t('pages.housing.info.subscribe.item3.title')}
                                    <ul className="list-['-_'] list-inside pl-4">
                                        <li>{t('pages.housing.info.subscribe.item3.p1')}</li>
                                        <li>{t('pages.housing.info.subscribe.item3.p2')}</li>
                                        <li>{t('pages.housing.info.subscribe.item3.p3')}</li>
                                    </ul>
                                </li>
                                <li>{t('pages.housing.info.subscribe.item4')}</li>
                            </ul>
                        </div>
                        <div>
                            <h4 className="font-semibold text-foreground mb-2">{t('pages.housing.info.cancel.title')}</h4>
                            <ul className="list-disc list-inside space-y-1">
                                <li>{t('pages.housing.info.cancel.item1')}</li>
                                <li>{t('pages.housing.info.cancel.item2')}</li>
                                <li>{t('pages.housing.info.cancel.item3')}</li>
                                <li>{t('pages.housing.info.cancel.item4.title')}
                                    <ul className="list-['-_'] list-inside pl-4">
                                      <li>{t('pages.housing.info.cancel.item4.p1')}</li>
                                      <li>{t('pages.housing.info.cancel.item4.p2')}</li>
                                      <li>{t('pages.housing.info.cancel.item4.p3')}</li>
                                    </ul>
                                </li>
                            </ul>
                        </div>
                        <div>
                            <h4 className="font-semibold text-foreground mb-2">{t('pages.housing.info.changeProvider.title')}</h4>
                             <ul className="list-disc list-inside space-y-1">
                                <li>{t('pages.housing.info.changeProvider.item1')}</li>
                                <li>{t('pages.housing.info.changeProvider.item2')}</li>
                            </ul>
                        </div>
                    </div>
                </div>
              </CardContent>
            </Card>
        </div>
      </div>
    </div>
  );
}
