"use client";

import { useRouter, useSearchParams } from "next/navigation";
import { Suspense, useEffect, useMemo, useState } from "react";
import {
  Button,
  ButtonLink,
  Card,
  EmptyState,
  Field,
  Input,
  PageHeader,
  Select,
  Textarea,
} from "@/components/ui";
import { useUnsavedGuard } from "@/components/unsaved";
import { useApp } from "@/lib/app-context";
import { soldeEmploye } from "@/lib/calcul";
import { erreurs } from "@/lib/copy";
import { aujourdHui, formatXof, labelMois } from "@/lib/format";
import type { ModePaiement } from "@/lib/types";

function Form() {
  const { data, mois, addPaiement } = useApp();
  const router = useRouter();
  const params = useSearchParams();
  const pre = params.get("employe") ?? "";
  const actifs = data.employes.filter((e) => e.actif);
  const [employeId, setEmployeId] = useState(pre || actifs[0]?.id || "");
  const [montant, setMontant] = useState("");
  const [date, setDate] = useState("");
  const [mode, setMode] = useState<ModePaiement>("especes");
  const [note, setNote] = useState("");
  const [errors, setErrors] = useState<Record<string, string>>({});
  const dirty = Boolean(montant || note);
  const { requestLeave, dialog } = useUnsavedGuard(dirty);

  useEffect(() => {
    setDate(aujourdHui());
  }, []);

  const emp = data.employes.find((e) => e.id === employeId);
  const solde = useMemo(
    () => (emp ? soldeEmploye(emp, mois, data.paiements, data.ajustements) : null),
    [emp, mois, data.paiements, data.ajustements],
  );

  if (actifs.length === 0) {
    return (
      <EmptyState
        title="Ajoutez un employé avant de payer"
        body="Un versement est toujours rattaché à une fiche."
        action={<ButtonLink href="/employes/nouveau">Ajouter un employé</ButtonLink>}
      />
    );
  }

  const onSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const next: Record<string, string> = {};
    if (!employeId) next.employe = erreurs.employeManquant;
    const n = Number(montant.replace(/\s/g, ""));
    if (!n || n <= 0) next.montant = erreurs.montantInvalide;
    setErrors(next);
    if (Object.keys(next).length || !emp) return;
    addPaiement({
      employeId,
      entrepriseId: emp.entrepriseId,
      montant: n,
      date,
      moisConcerne: mois,
      mode,
      note: note.trim(),
    });
    router.replace(`/employes/${employeId}`);
  };

  return (
    <div className="mx-auto max-w-xl">
      {dialog}
      <PageHeader
        kicker="Action principale"
        title="Enregistrer un paiement"
        subtitle={`Le versement sera imputé sur ${labelMois(mois)}.`}
      />
      {solde ? (
        <Card className="mb-4 bg-forest text-[#f4efe6]">
          <p className="text-xs text-[#d7c4a0]">{emp?.nom}</p>
          <p className="mt-1 text-sm">
            Reste à payer : <strong>{formatXof(solde.resteAPayer)}</strong>
          </p>
          {solde.resteAPayer > 0 ? (
            <Button
              type="button"
              variant="gold"
              className="mt-3"
              onClick={() => setMontant(String(solde.resteAPayer))}
            >
              Solder le mois ({formatXof(solde.resteAPayer)})
            </Button>
          ) : null}
        </Card>
      ) : null}
      <Card>
        <form className="flex flex-col gap-4" onSubmit={onSubmit}>
          <Field label="Employé" error={errors.employe}>
            <Select value={employeId} onChange={(e) => setEmployeId(e.target.value)}>
              {actifs.map((e) => (
                <option key={e.id} value={e.id}>
                  {e.nom}
                </option>
              ))}
            </Select>
          </Field>
          <Field label="Montant (FCFA)" error={errors.montant}>
            <Input
              value={montant}
              onChange={(e) => setMontant(e.target.value)}
              inputMode="numeric"
              placeholder="50000"
            />
          </Field>
          <Field label="Date du versement">
            <Input type="date" value={date} onChange={(e) => setDate(e.target.value)} />
          </Field>
          <Field label="Mode">
            <Select value={mode} onChange={(e) => setMode(e.target.value as ModePaiement)}>
              <option value="especes">Espèces</option>
              <option value="orange-money">Orange Money</option>
              <option value="moov-money">Moov Money</option>
              <option value="virement">Virement</option>
              <option value="autre">Autre</option>
            </Select>
          </Field>
          <Field label="Note" hint="Optionnel — ex. acompte, reliquat">
            <Textarea value={note} onChange={(e) => setNote(e.target.value)} />
          </Field>
          <div className="flex flex-col gap-2 sm:flex-row-reverse">
            <Button type="submit" className="flex-1">
              Enregistrer le paiement
            </Button>
            <Button
              type="button"
              variant="secondary"
              className="flex-1"
              onClick={() => requestLeave(() => router.back())}
            >
              Annuler
            </Button>
          </div>
        </form>
      </Card>
    </div>
  );
}

export default function NouveauPaiementPage() {
  return (
    <Suspense fallback={<div className="skeleton mx-auto h-80 max-w-xl rounded-[28px]" />}>
      <Form />
    </Suspense>
  );
}
