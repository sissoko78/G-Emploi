"use client";

import { useRouter, useSearchParams } from "next/navigation";
import { Suspense, useState } from "react";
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
import { erreurs } from "@/lib/copy";
import { labelMois } from "@/lib/format";
import type { TypeAjustement } from "@/lib/types";

function Form() {
  const { data, mois, addAjustement } = useApp();
  const router = useRouter();
  const params = useSearchParams();
  const actifs = data.employes.filter((e) => e.actif);
  const [employeId, setEmployeId] = useState(params.get("employe") ?? actifs[0]?.id ?? "");
  const [type, setType] = useState<TypeAjustement>("prime");
  const [montant, setMontant] = useState("");
  const [motif, setMotif] = useState("");
  const [errors, setErrors] = useState<Record<string, string>>({});
  const dirty = Boolean(montant || motif);
  const { requestLeave, dialog } = useUnsavedGuard(dirty);

  if (actifs.length === 0) {
    return (
      <EmptyState
        title="Pas d’employé actif"
        body="Un ajustement s’applique toujours à une fiche du mois."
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
    if (!motif.trim()) next.motif = erreurs.champRequis("un motif");
    setErrors(next);
    if (Object.keys(next).length) return;
    const emp = data.employes.find((x) => x.id === employeId);
    if (!emp) return;
    addAjustement({
      employeId,
      entrepriseId: emp.entrepriseId,
      moisConcerne: mois,
      type,
      montant: n,
      motif: motif.trim(),
    });
    router.replace(`/employes/${employeId}`);
  };

  return (
    <div className="mx-auto max-w-xl">
      {dialog}
      <PageHeader
        kicker={labelMois(mois)}
        title="Prime, retenue ou avance"
        subtitle="La prime augmente le dû, la retenue le diminue. L’avance est suivie, sans changer le net."
      />
      <div className="mb-4 grid grid-cols-3 gap-2">
        {(
          [
            ["prime", "Prime"],
            ["retenue", "Retenue"],
            ["avance", "Avance"],
          ] as const
        ).map(([id, label]) => (
          <button
            key={id}
            type="button"
            onClick={() => setType(id)}
            className={`min-h-12 rounded-2xl text-sm font-medium ${
              type === id ? "bg-ink text-[#f6efe4]" : "bg-white border border-[var(--card-edge)]"
            }`}
          >
            {label}
          </button>
        ))}
      </div>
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
            <Input value={montant} onChange={(e) => setMontant(e.target.value)} inputMode="numeric" />
          </Field>
          <Field label="Motif" error={errors.motif}>
            <Textarea value={motif} onChange={(e) => setMotif(e.target.value)} placeholder="Prime de responsabilité, absence…" />
          </Field>
          <div className="flex flex-col gap-2 sm:flex-row-reverse">
            <Button type="submit" className="flex-1">
              {type === "prime"
                ? "Ajouter la prime"
                : type === "retenue"
                  ? "Ajouter la retenue"
                  : "Enregistrer l’avance"}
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

export default function NouvelAjustementPage() {
  return (
    <Suspense fallback={<div className="skeleton mx-auto h-72 max-w-xl rounded-[28px]" />}>
      <Form />
    </Suspense>
  );
}
