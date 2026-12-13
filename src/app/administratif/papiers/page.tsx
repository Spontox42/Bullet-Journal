
"use client";

import { useState, useEffect } from 'react';
import { FileText, Contact, Calendar, KeyRound, HeartPulse, Shield, AlertTriangle } from 'lucide-react';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { getPapiersPersoData, PaperData, getPapiersPersoStorageKey, initialPaperData } from '@/lib/events';

export default function PapiersPersoPage() {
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
                  <FileText className="text-primary" /> Papiers Personnels
                </h1>
                <p className="text-muted-foreground mt-2">
                  Gérez vos documents personnels importants.
                </p>
              </header>
              <div className="text-center py-12 text-muted-foreground">
                <p>Chargement...</p>
              </div>
            </div>
      )
  }

  return (
    <div className="space-y-8">
      <header>
        <h1 className="text-4xl font-bold font-headline tracking-tight flex items-center gap-3">
          <FileText className="text-primary" /> Papiers Personnels
        </h1>
        <p className="text-muted-foreground mt-2">
          Gérez vos documents personnels importants.
        </p>
      </header>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2"><Contact /> Carte d’identité</CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="space-y-2">
              <Label htmlFor="id-numero">Numéro</Label>
              <Input id="id-numero" value={data.identite.numero} onChange={(e) => handleChange('identite', 'numero', e.target.value)} />
            </div>
            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label htmlFor="id-emission">Date d'émission</Label>
                <Input id="id-emission" type="date" value={data.identite.dateEmission} onChange={(e) => handleChange('identite', 'dateEmission', e.target.value)} />
              </div>
              <div className="space-y-2">
                <Label htmlFor="id-expiration">Date d'expiration</Label>
                <Input id="id-expiration" type="date" value={data.identite.dateExpiration} onChange={(e) => handleChange('identite', 'dateExpiration', e.target.value)} />
              </div>
            </div>
             <div className="space-y-2 pt-2">
                <Label>Infos</Label>
                <div className="text-sm text-muted-foreground p-3 bg-muted/50 rounded-lg">
                    <ul className="list-disc list-inside space-y-1">
                        <li><span className="font-semibold">Durée de validité :</span> 15 ans (10 ans si délivrée avant 2014).</li>
                        <li><span className="font-semibold">Où la refaire ?</span> → En mairie avec station biométrique (prendre RDV en ligne).</li>
                        <li><span className="font-semibold">Pièces à fournir :</span> photo d’identité récente, justificatif de domicile, ancienne carte.</li>
                    </ul>
                </div>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2"><Contact /> Passeport</CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="space-y-2">
              <Label htmlFor="pass-numero">Numéro</Label>
              <Input id="pass-numero" value={data.passeport.numero} onChange={(e) => handleChange('passeport', 'numero', e.target.value)} />
            </div>
            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label htmlFor="pass-emission">Date d'émission</Label>
                <Input id="pass-emission" type="date" value={data.passeport.dateEmission} onChange={(e) => handleChange('passeport', 'dateEmission', e.target.value)} />
              </div>
              <div className="space-y-2">
                <Label htmlFor="pass-expiration">Date d'expiration</Label>
                <Input id="pass-expiration" type="date" value={data.passeport.dateExpiration} onChange={(e) => handleChange('passeport', 'dateExpiration', e.target.value)} />
              </div>
            </div>
            <div className="space-y-2 pt-2">
                <Label>Infos</Label>
                <div className="text-sm text-muted-foreground p-3 bg-muted/50 rounded-lg min-h-[100px]">
                    <ul className="list-disc list-inside space-y-1">
                        <li><span className="font-semibold">Durée de validité :</span> 10 ans (5 ans pour mineurs).</li>
                        <li><span className="font-semibold">Où le refaire ?</span> → En mairie avec station biométrique (RDV obligatoire).</li>
                        <li><span className="font-semibold">Pièces à fournir :</span> timbre fiscal (: timbres.impots.gouv.fr) payant, photo d’identité, justificatif de domicile, ancien passeport.</li>
                    </ul>
                </div>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2"><KeyRound /> Permis de conduire</CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="grid grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label htmlFor="permis-numero">Numéro</Label>
                  <Input id="permis-numero" value={data.permis.numero} onChange={(e) => handleChange('permis', 'numero', e.target.value)} />
                </div>
                 <div className="space-y-2">
                    <Label htmlFor="permis-points">Nombre de points</Label>
                    <Input id="permis-points" type="number" value={data.permis.nbPoints} onChange={(e) => handleChange('permis', 'nbPoints', e.target.value)} />
                </div>
            </div>
             <div className="space-y-2">
                <Label htmlFor="permis-obtention">Date d'obtention</Label>
                <Input id="permis-obtention" type="date" value={data.permis.dateObtention} onChange={(e) => handleChange('permis', 'dateObtention', e.target.value)} />
              </div>
             <div className="space-y-2">
              <Label htmlFor="permis-categories">Catégories</Label>
              <Input id="permis-categories" value={data.permis.categories} onChange={(e) => handleChange('permis', 'categories', e.target.value)} placeholder="Ex: B, A1" />
            </div>
            <div className="space-y-2 pt-2">
                <Label>Infos</Label>
                <div className="text-sm text-muted-foreground p-3 bg-muted/50 rounded-lg min-h-[70px]">
                     <ul className="list-disc list-inside space-y-1">
                        <li><span className="font-semibold">Validité :</span> illimitée pour les anciens modèles "rose", mais renouvellement obligatoire pour les nouveaux (15 ans).</li>
                        <li><span className="font-semibold">Vérifier ses points :</span> sur le site Télépoints.</li>
                        <li><span className="font-semibold">Refaire son permis (perdu/volé/détérioré) :</span> demande sur l’ANTS (Agence Nationale des Titres Sécurisés).</li>
                    </ul>
                </div>
            </div>
          </CardContent>
        </Card>
        
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2"><HeartPulse /> Carte Vitale</CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="space-y-2">
              <Label htmlFor="vitale-numero">Numéro de sécurité sociale</Label>
              <Input id="vitale-numero" value={data.vitale.numero} onChange={(e) => handleChange('vitale', 'numero', e.target.value)} />
            </div>
            <div className="space-y-2 pt-2">
                <Label>Infos</Label>
                <div className="text-sm text-muted-foreground p-3 bg-muted/50 rounded-lg min-h-[50px]">
                    <ul className="list-disc list-inside space-y-1">
                        <li><span className="font-semibold">Validité :</span> pas de date d’expiration, mais doit être mise à jour.</li>
                        <li><span className="font-semibold">Mise à jour :</span> en pharmacie ou dans une borne CPAM, au moins 1 fois/an.</li>
                        <li><span className="font-semibold">En cas de perte/vol :</span> déclaration en ligne sur Ameli.fr, un duplicata est envoyé.</li>
                    </ul>
                </div>
            </div>
          </CardContent>
        </Card>
        
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2"><Shield /> Mutuelle santé</CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
             <div className="space-y-2">
              <Label htmlFor="mutuelle-nom">Nom de la mutuelle</Label>
              <Input id="mutuelle-nom" value={data.mutuelle.nom} onChange={(e) => handleChange('mutuelle', 'nom', e.target.value)} />
            </div>
            <div className="space-y-2">
              <Label htmlFor="mutuelle-adherent">Numéro d'adhérent</Label>
              <Input id="mutuelle-adherent" value={data.mutuelle.numeroAdherent} onChange={(e) => handleChange('mutuelle', 'numeroAdherent', e.target.value)} />
            </div>
            <div className="space-y-2">
                <Label htmlFor="mutuelle-validite">Date de validité</Label>
                <Input id="mutuelle-validite" type="date" value={data.mutuelle.validite} onChange={(e) => handleChange('mutuelle', 'validite', e.target.value)} />
            </div>
            <div className="space-y-2 pt-2">
                <Label>Infos</Label>
                <div className="text-sm text-muted-foreground p-3 bg-muted/50 rounded-lg min-h-[70px]">
                   <ul className="list-disc list-inside space-y-1">
                        <li><span className="font-semibold">Contrat :</span> souvent valable 1 an, reconduit automatiquement.</li>
                        <li><span className="font-semibold">Vérification :</span> à la date anniversaire → comparer garanties/prix avec d’autres mutuelles.</li>
                        <li><span className="font-semibold">Résiliation :</span> possible à tout moment après un an (loi résiliation infra-annuelle).</li>
                        <li><span className="font-semibold">En cas de changement d’emploi :</span> penser à activer ou refuser la mutuelle d’entreprise.</li>
                    </ul>
                </div>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
