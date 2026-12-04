"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";
import { Button, Card, Field, Input, PageHeader, Textarea } from "@/components/ui";
import { useUnsavedGuard } from "@/components/unsaved";
import { useApp } from "@/lib/app-context";
import { erreurs } from "@/lib/copy";

export default function NouvelleEntreprisePage() {
  const { saveEntreprise } = useApp();
  const router = useRouter();
  const [nom, setNom] = useState("");
  const [secteur, setSecteur] = useState("");
  const [adresse, setAdresse] = useState("");
  const [telephone, setTelephone] = useState("");
  const [error, setError] = useState("");
  const dirty = Boolean(nom || secteur || adresse || telephone);
  const { requestLeave, dialog } = useUnsavedGuard(dirty);

  const onSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!nom.trim()) {
      setError(erreurs.champRequis("le nom de l’entreprise"));
      return;
    }
    const id = saveEntreprise({
      nom: nom.trim(),
      secteur: secteur.trim() || "Non précisé",
      adresse: adresse.trim(),
      telephone: telephone.trim(),
      archivee: false,
    });
    router.replace(`/entreprises/${id}`);
  };

  return (
    <div className="max-w-xl">
      {dialog}
      <PageHeader
        kicker="Nouvelle fiche"
        title="Créer une entreprise"
        subtitle="Vous pourrez y rattacher des employés juste après."
      />
      <Card>
        <form className="flex flex-col gap-4" onSubmit={onSubmit}>
          <Field label="Nom de l’entreprise" error={error}>
            <Input value={nom} onChange={(e) => { setNom(e.target.value); setError(""); }} placeholder="Savonnerie Kourouma" />
          </Field>
          <Field label="Secteur d’activité">
            <Input value={secteur} onChange={(e) => setSecteur(e.target.value)} placeholder="Commerce, transport…" />
          </Field>
          <Field label="Téléphone">
            <Input value={telephone} onChange={(e) => setTelephone(e.target.value)} inputMode="tel" />
          </Field>
          <Field label="Adresse">
            <Textarea value={adresse} onChange={(e) => setAdresse(e.target.value)} />
          </Field>
          <div className="flex flex-col gap-2 sm:flex-row-reverse">
            <Button type="submit" className="flex-1">Enregistrer l’entreprise</Button>
            <Button type="button" variant="secondary" className="flex-1" onClick={() => requestLeave(() => router.push("/entreprises"))}>
              Annuler
            </Button>
          </div>
        </form>
      </Card>
    </div>
  );
}
