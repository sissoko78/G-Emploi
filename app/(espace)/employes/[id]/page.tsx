"use client";

import { useParams } from "next/navigation";
import { useState } from "react";
import { MonthPicker } from "@/components/month-picker";
import {
  BadgeStatut,
  Button,
  ButtonLink,
  Card,
  ConfirmDialog,
  EmptyState,
  Field,
  Input,
  PageHeader,
  Select,
  Textarea,
} from "@/components/ui";
import { useApp } from "@/lib/app-context";
import { soldeEmploye } from "@/lib/calcul";
import {
  formatDate,
  formatXof,
  labelAjustement,
  labelMode,
} from "@/lib/format";

export default function EmployeDetailPage() {
  const { id } = useParams<{ id: string }>();
  const { data, mois, saveEmploye, setEmployeActif, cancelPaiement } = useApp();
  const emp = data.employes.find((e) => e.id === id);
  const [editing, setEditing] = useState(false);
  const [askOff, setAskOff] = useState(false);
  const [cancelId, setCancelId] = useState<string | null>(null);

  if (!emp) {
    return (
      <EmptyState
        title="Employé introuvable"
        body="Cette fiche n’est pas sur cet appareil."
        action={<ButtonLink href="/employes">Retour aux employés</ButtonLink>}
      />
    );
  }

  const ent = data.entreprises.find((e) => e.id === emp.entrepriseId);
  const s = soldeEmploye(emp, mois, data.paiements, data.ajustements);
  const paiements = data.paiements
    .filter((p) => p.employeId === emp.id)
    .sort((a, b) => b.date.localeCompare(a.date));
  const aj = data.ajustements.filter(
    (a) => a.employeId === emp.id && a.moisConcerne === mois,
  );

  return (
    <div>
      <PageHeader
        kicker={ent?.nom}
        title={emp.nom}
        subtitle={`${emp.poste} · embauché le ${formatDate(emp.dateEmbauche)}`}
        actions={
          <div className="flex flex-wrap gap-2">
            <MonthPicker />
            <ButtonLink href={`/paiements/nouveau?employe=${emp.id}`} variant="gold">
              Enregistrer un paiement
            </ButtonLink>
          </div>
        }
      />

      <div className="grid gap-3 sm:grid-cols-4">
        <Card>
          <p className="text-xs text-muted">Net dû</p>
          <p className="mt-1 text-xl font-medium">{formatXof(s.netDu)}</p>
        </Card>
        <Card>
          <p className="text-xs text-muted">Versé</p>
          <p className="mt-1 text-xl font-medium">{formatXof(s.totalVerse)}</p>
        </Card>
        <Card className="bg-forest text-[#f4efe6]">
          <p className="text-xs text-[#d7c4a0]">Reste</p>
          <p className="mt-1 text-xl font-medium">{formatXof(s.resteAPayer)}</p>
        </Card>
        <Card>
          <p className="text-xs text-muted">Statut</p>
          <div className="mt-2">
            <BadgeStatut statut={s.statut} />
          </div>
        </Card>
      </div>

      <p className="mt-3 text-xs text-muted">
        Salaire {formatXof(s.salaireBase)}
        {s.primes ? ` + primes ${formatXof(s.primes)}` : ""}
        {s.retenues ? ` − retenues ${formatXof(s.retenues)}` : ""}
        {s.avances ? ` · avances suivies ${formatXof(s.avances)}` : ""}
      </p>

      <div className="mt-8 grid gap-6 lg:grid-cols-2">
        <section>
          <div className="mb-3 flex items-center justify-between">
            <h2 className="font-[family-name:var(--font-display)] text-2xl">Paiements</h2>
            <ButtonLink href={`/paiements/nouveau?employe=${emp.id}`} variant="ghost">
              Ajouter
            </ButtonLink>
          </div>
          {paiements.length === 0 ? (
            <EmptyState
              title="Aucun versement"
              body="Le premier acompte apparaîtra ici, avec le mode et la date."
              action={
                <ButtonLink href={`/paiements/nouveau?employe=${emp.id}`}>
                  Enregistrer un paiement
                </ButtonLink>
              }
            />
          ) : (
            <ul className="space-y-2">
              {paiements.map((p) => (
                <li
                  key={p.id}
                  className={`rounded-2xl border border-[var(--card-edge)] bg-card p-4 ${p.annule ? "opacity-50" : ""}`}
                >
                  <div className="flex items-start justify-between gap-3">
                    <div>
                      <p className="font-medium">{formatXof(p.montant)}</p>
                      <p className="text-xs text-muted">
                        {formatDate(p.date)} · {p.moisConcerne} · {labelMode(p.mode)}
                        {p.annule ? " · Annulé" : ""}
                      </p>
                      {p.note ? <p className="mt-1 text-xs">{p.note}</p> : null}
                    </div>
                    {!p.annule ? (
                      <Button variant="ghost" onClick={() => setCancelId(p.id)}>
                        Annuler le paiement
                      </Button>
                    ) : null}
                  </div>
                </li>
              ))}
            </ul>
          )}
        </section>

        <section>
          <div className="mb-3 flex items-center justify-between">
            <h2 className="font-[family-name:var(--font-display)] text-2xl">
              Primes & retenues
            </h2>
            <ButtonLink href={`/ajustements/nouveau?employe=${emp.id}`} variant="ghost">
              Ajouter
            </ButtonLink>
          </div>
          {aj.length === 0 ? (
            <EmptyState
              title="Rien ce mois-ci"
              body="Une prime, une retenue ou une avance sera prise en compte dans le solde."
              action={
                <ButtonLink href={`/ajustements/nouveau?employe=${emp.id}`}>
                  Ajouter un ajustement
                </ButtonLink>
              }
            />
          ) : (
            <ul className="space-y-2">
              {aj.map((a) => (
                <li key={a.id} className="rounded-2xl border border-[var(--card-edge)] bg-card p-4">
                  <p className="font-medium">
                    {labelAjustement(a.type)} · {formatXof(a.montant)}
                  </p>
                  <p className="text-xs text-muted">{a.motif}</p>
                </li>
              ))}
            </ul>
          )}

          <Card className="mt-6">
            <div className="flex items-center justify-between">
              <h3 className="font-medium">Fiche</h3>
              <Button variant="ghost" onClick={() => setEditing((v) => !v)}>
                {editing ? "Fermer" : "Modifier la fiche"}
              </Button>
            </div>
            {editing ? (
              <EditEmploye
                emp={emp}
                onSave={(patch) => {
                  saveEmploye({ ...emp, ...patch, id: emp.id });
                  setEditing(false);
                }}
              />
            ) : (
              <dl className="mt-3 space-y-2 text-sm">
                <div className="flex justify-between">
                  <dt className="text-muted">Téléphone</dt>
                  <dd>{emp.telephone || "—"}</dd>
                </div>
                <div className="flex justify-between">
                  <dt className="text-muted">Salaire de base</dt>
                  <dd>{formatXof(emp.salaireBase)}</dd>
                </div>
                {emp.note ? <p className="pt-2 text-muted">{emp.note}</p> : null}
              </dl>
            )}
            <Button variant="secondary" className="mt-5 w-full" onClick={() => setAskOff(true)}>
              {emp.actif ? "Désactiver l’employé" : "Réactiver l’employé"}
            </Button>
            <p className="mt-2 text-xs text-muted">
              La désactivation conserve tout l’historique. Rien n’est effacé.
            </p>
          </Card>
        </section>
      </div>

      <ConfirmDialog
        open={askOff}
        title={emp.actif ? "Désactiver cet employé ?" : "Le réactiver ?"}
        body={
          emp.actif
            ? "Il disparaîtra du tableau de bord, mais ses paiements restent consultables."
            : "Il reviendra dans les listes du mois en cours."
        }
        confirmLabel={emp.actif ? "Désactiver l’employé" : "Réactiver l’employé"}
        onCancel={() => setAskOff(false)}
        onConfirm={() => {
          setEmployeActif(emp.id, !emp.actif);
          setAskOff(false);
        }}
      />
      <ConfirmDialog
        open={Boolean(cancelId)}
        title="Annuler ce paiement ?"
        body="Le solde du mois sera recalculé immédiatement. L’opération restera visible dans l’historique."
        confirmLabel="Annuler le paiement"
        danger
        onCancel={() => setCancelId(null)}
        onConfirm={() => {
          if (cancelId) cancelPaiement(cancelId);
          setCancelId(null);
        }}
      />
    </div>
  );
}

function EditEmploye({
  emp,
  onSave,
}: {
  emp: {
    nom: string;
    telephone: string;
    poste: string;
    salaireBase: number;
    dateEmbauche: string;
    note: string;
    entrepriseId: string;
  };
  onSave: (p: typeof emp) => void;
}) {
  const { data } = useApp();
  const [form, setForm] = useState({
    ...emp,
    salaire: String(emp.salaireBase),
  });
  return (
    <form
      className="mt-4 flex flex-col gap-3"
      onSubmit={(e) => {
        e.preventDefault();
        onSave({
          nom: form.nom,
          telephone: form.telephone,
          poste: form.poste,
          salaireBase: Number(form.salaire),
          dateEmbauche: form.dateEmbauche,
          note: form.note,
          entrepriseId: form.entrepriseId,
        });
      }}
    >
      <Field label="Nom">
        <Input value={form.nom} onChange={(e) => setForm({ ...form, nom: e.target.value })} />
      </Field>
      <Field label="Entreprise">
        <Select
          value={form.entrepriseId}
          onChange={(e) => setForm({ ...form, entrepriseId: e.target.value })}
        >
          {data.entreprises.map((x) => (
            <option key={x.id} value={x.id}>
              {x.nom}
            </option>
          ))}
        </Select>
      </Field>
      <Field label="Poste">
        <Input value={form.poste} onChange={(e) => setForm({ ...form, poste: e.target.value })} />
      </Field>
      <Field label="Téléphone">
        <Input value={form.telephone} onChange={(e) => setForm({ ...form, telephone: e.target.value })} />
      </Field>
      <Field label="Salaire de base">
        <Input value={form.salaire} onChange={(e) => setForm({ ...form, salaire: e.target.value })} />
      </Field>
      <Field label="Note">
        <Textarea value={form.note} onChange={(e) => setForm({ ...form, note: e.target.value })} />
      </Field>
      <Button type="submit">Enregistrer la fiche</Button>
    </form>
  );
}
