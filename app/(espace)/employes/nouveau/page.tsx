"use client";

import { useRouter, useSearchParams } from "next/navigation";
import { Suspense, useEffect, useState } from "react";
import { Button, Card, EmptyState, Field, Input, PageHeader, Select, Textarea } from "@/components/ui";
import { useUnsavedGuard } from "@/components/unsaved";
import { useApp } from "@/lib/app-context";
import { erreurs } from "@/lib/copy";
import { aujourdHui } from "@/lib/format";
import { ButtonLink } from "@/components/ui";

function Form() {
  const { data, saveEmploye } = useApp();
  const router = useRouter();
  const params = useSearchParams();
  const entreprises = data.entreprises.filter((e) => !e.archivee);
  const [entrepriseId, setEntrepriseId] = useState(params.get("entreprise") ?? entreprises[0]?.id ?? "");
  const [nom, setNom] = useState("");
  const [telephone, setTelephone] = useState("");
  const [poste, setPoste] = useState("");
  const [salaire, setSalaire] = useState("");
  const [dateEmbauche, setDateEmbauche] = useState("");
  const [note, setNote] = useState("");
  const [errors, setErrors] = useState<Record<string, string>>({});
  const dirty = Boolean(nom || telephone || poste || salaire || note);
  const { requestLeave, dialog } = useUnsavedGuard(dirty);

  useEffect(() => {
    setDateEmbauche(aujourdHui());
  }, []);

  if (entreprises.length === 0) {
    return (
      <EmptyState
        title="Créez d’abord une entreprise"
        body="Un employé doit être rattaché à une entreprise."
        action={<ButtonLink href="/entreprises/nouvelle">Créer une entreprise</ButtonLink>}
      />
    );
  }

  const onSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const next: Record<string, string> = {};
    if (!nom.trim()) next.nom = erreurs.champRequis("le nom complet");
    if (!entrepriseId) next.entreprise = erreurs.entrepriseManquante;
    const n = Number(salaire.replace(/\s/g, ""));
    if (!n || n <= 0) next.salaire = erreurs.montantInvalide;
    setErrors(next);
    if (Object.keys(next).length) return;
    const id = saveEmploye({
      entrepriseId,
      nom: nom.trim(),
      telephone: telephone.trim(),
      poste: poste.trim() || "Non précisé",
      salaireBase: n,
      dateEmbauche,
      actif: true,
      note: note.trim(),
    });
    router.replace(`/employes/${id}`);
  };

  return (
    <div className="max-w-xl">
      {dialog}
      <PageHeader
        kicker="Nouvelle fiche"
        title="Ajouter un employé"
        subtitle="Le solde se calcule à partir du salaire de base. Aucune suppression définitive."
      />
      <Card>
        <form className="flex flex-col gap-4" onSubmit={onSubmit}>
          <Field label="Entreprise" error={errors.entreprise}>
            <Select value={entrepriseId} onChange={(e) => setEntrepriseId(e.target.value)}>
              {entreprises.map((e) => (
                <option key={e.id} value={e.id}>
                  {e.nom}
                </option>
              ))}
            </Select>
          </Field>
          <Field label="Nom complet" error={errors.nom}>
            <Input value={nom} onChange={(e) => setNom(e.target.value)} placeholder="Fatoumata Coulibaly" />
          </Field>
          <Field label="Poste">
            <Input value={poste} onChange={(e) => setPoste(e.target.value)} placeholder="Comptable" />
          </Field>
          <Field label="Téléphone">
            <Input value={telephone} onChange={(e) => setTelephone(e.target.value)} inputMode="tel" />
          </Field>
          <Field label="Salaire mensuel de base (FCFA)" error={errors.salaire}>
            <Input value={salaire} onChange={(e) => setSalaire(e.target.value)} inputMode="numeric" placeholder="150000" />
          </Field>
          <Field label="Date d’embauche">
            <Input type="date" value={dateEmbauche} onChange={(e) => setDateEmbauche(e.target.value)} />
          </Field>
          <Field label="Note interne">
            <Textarea value={note} onChange={(e) => setNote(e.target.value)} placeholder="Optionnel" />
          </Field>
          <div className="flex flex-col gap-2 sm:flex-row-reverse">
            <Button type="submit" className="flex-1">Enregistrer l’employé</Button>
            <Button type="button" variant="secondary" className="flex-1" onClick={() => requestLeave(() => router.push("/employes"))}>
              Annuler
            </Button>
          </div>
        </form>
      </Card>
    </div>
  );
}

export default function NouveauEmployePage() {
  return (
    <Suspense fallback={<div className="skeleton h-80 rounded-[28px]" />}>
      <Form />
    </Suspense>
  );
}
