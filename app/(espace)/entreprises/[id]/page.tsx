"use client";

import { useParams, useRouter } from "next/navigation";
import { useMemo, useState } from "react";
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
  Textarea,
} from "@/components/ui";
import { useApp } from "@/lib/app-context";
import { soldeEmploye, totaux } from "@/lib/calcul";
import { formatXof, initials } from "@/lib/format";
import Link from "next/link";

export default function EntrepriseDetailPage() {
  const { id } = useParams<{ id: string }>();
  const router = useRouter();
  const { data, mois, saveEntreprise, archiveEntreprise } = useApp();
  const ent = data.entreprises.find((e) => e.id === id);
  const [editing, setEditing] = useState(false);
  const [askArchive, setAskArchive] = useState(false);
  const [nom, setNom] = useState(ent?.nom ?? "");
  const [secteur, setSecteur] = useState(ent?.secteur ?? "");
  const [adresse, setAdresse] = useState(ent?.adresse ?? "");
  const [telephone, setTelephone] = useState(ent?.telephone ?? "");

  const emps = useMemo(
    () => data.employes.filter((e) => e.entrepriseId === id),
    [data.employes, id],
  );
  const actifs = emps.filter((e) => e.actif);
  const t = totaux(
    actifs.map((e) => soldeEmploye(e, mois, data.paiements, data.ajustements)),
  );

  if (!ent) {
    return (
      <EmptyState
        title="Entreprise introuvable"
        body="Elle a peut-être été retirée de cet appareil."
        action={<ButtonLink href="/entreprises">Retour aux entreprises</ButtonLink>}
      />
    );
  }

  return (
    <div>
      <PageHeader
        kicker={ent.secteur}
        title={ent.nom}
        subtitle={ent.adresse || "Adresse non renseignée"}
        actions={
          <div className="flex flex-wrap gap-2">
            <MonthPicker />
            <ButtonLink href={`/employes/nouveau?entreprise=${ent.id}`}>
              Ajouter un employé
            </ButtonLink>
          </div>
        }
      />

      <div className="grid gap-3 sm:grid-cols-3">
        <Card>
          <p className="text-xs text-muted">Employés actifs</p>
          <p className="mt-1 font-[family-name:var(--font-display)] text-3xl">{actifs.length}</p>
        </Card>
        <Card>
          <p className="text-xs text-muted">Total versé</p>
          <p className="mt-1 font-[family-name:var(--font-display)] text-2xl">{formatXof(t.verse)}</p>
        </Card>
        <Card className="bg-forest text-[#f4efe6]">
          <p className="text-xs text-[#d7c4a0]">Reste à payer</p>
          <p className="mt-1 font-[family-name:var(--font-display)] text-2xl">{formatXof(t.reste)}</p>
        </Card>
      </div>

      <div className="mt-8 grid gap-6 lg:grid-cols-[1.2fr_0.8fr]">
        <div>
          <h2 className="font-[family-name:var(--font-display)] text-2xl">Équipe</h2>
          {emps.length === 0 ? (
            <div className="mt-3">
              <EmptyState
                title="Personne n’est rattaché ici"
                body="Ajoutez un premier salarié pour suivre le solde de cette entreprise."
                action={
                  <ButtonLink href={`/employes/nouveau?entreprise=${ent.id}`}>
                    Ajouter un employé
                  </ButtonLink>
                }
              />
            </div>
          ) : (
            <ul className="mt-3 space-y-2">
              {emps.map((e) => {
                const s = soldeEmploye(e, mois, data.paiements, data.ajustements);
                return (
                  <li key={e.id}>
                    <Link
                      href={`/employes/${e.id}`}
                      className="flex min-h-14 items-center gap-3 rounded-2xl border border-[var(--card-edge)] bg-card px-3"
                    >
                      <span className="flex size-10 items-center justify-center rounded-xl bg-[#efe6d6] text-xs font-semibold">
                        {initials(e.nom)}
                      </span>
                      <span className="flex-1">
                        <span className="block font-medium">{e.nom}</span>
                        <span className="text-xs text-muted">{e.poste}</span>
                      </span>
                      <BadgeStatut statut={e.actif ? s.statut : "impaye"} />
                    </Link>
                  </li>
                );
              })}
            </ul>
          )}
        </div>

        <Card>
          <div className="flex items-center justify-between">
            <h2 className="font-medium">Fiche</h2>
            <Button variant="ghost" onClick={() => setEditing((v) => !v)}>
              {editing ? "Fermer" : "Modifier la fiche"}
            </Button>
          </div>
          {editing ? (
            <form
              className="mt-4 flex flex-col gap-3"
              onSubmit={(e) => {
                e.preventDefault();
                saveEntreprise({
                  id: ent.id,
                  nom,
                  secteur,
                  adresse,
                  telephone,
                  archivee: ent.archivee,
                });
                setEditing(false);
              }}
            >
              <Field label="Nom">
                <Input value={nom} onChange={(e) => setNom(e.target.value)} />
              </Field>
              <Field label="Secteur">
                <Input value={secteur} onChange={(e) => setSecteur(e.target.value)} />
              </Field>
              <Field label="Téléphone">
                <Input value={telephone} onChange={(e) => setTelephone(e.target.value)} />
              </Field>
              <Field label="Adresse">
                <Textarea value={adresse} onChange={(e) => setAdresse(e.target.value)} />
              </Field>
              <Button type="submit">Enregistrer les modifications</Button>
            </form>
          ) : (
            <dl className="mt-4 space-y-2 text-sm">
              <Row k="Téléphone" v={ent.telephone || "—"} />
              <Row k="Adresse" v={ent.adresse || "—"} />
            </dl>
          )}
          <Button
            variant="secondary"
            className="mt-6 w-full"
            onClick={() => setAskArchive(true)}
          >
            {ent.archivee ? "Désarchiver l’entreprise" : "Archiver l’entreprise"}
          </Button>
        </Card>
      </div>

      <ConfirmDialog
        open={askArchive}
        title={ent.archivee ? "Remettre cette entreprise en activité ?" : "Archiver cette entreprise ?"}
        body={
          ent.archivee
            ? "Elle réapparaîtra dans les filtres et le tableau de bord."
            : "Les salariés et l’historique restent visibles. Rien n’est supprimé."
        }
        confirmLabel={ent.archivee ? "Désarchiver" : "Archiver"}
        onCancel={() => setAskArchive(false)}
        onConfirm={() => {
          archiveEntreprise(ent.id, !ent.archivee);
          setAskArchive(false);
          if (!ent.archivee) router.push("/entreprises");
        }}
      />
    </div>
  );
}

function Row({ k, v }: { k: string; v: string }) {
  return (
    <div className="flex justify-between gap-4">
      <dt className="text-muted">{k}</dt>
      <dd className="text-right">{v}</dd>
    </div>
  );
}
