"use client";

import Link from "next/link";
import { useMemo, useState } from "react";
import { ArrowRight, Wallet } from "lucide-react";
import { MonthPicker } from "@/components/month-picker";
import {
  BadgeStatut,
  ButtonLink,
  Card,
  EmptyState,
  PageHeader,
  ProgressBar,
} from "@/components/ui";
import { useApp } from "@/lib/app-context";
import { soldeEmploye, totaux, progression } from "@/lib/calcul";
import { formatXof, initials, labelMois } from "@/lib/format";

export default function TableauDeBordPage() {
  const { data, mois, ready } = useApp();
  const [entrepriseId, setEntrepriseId] = useState("toutes");

  const entreprises = data.entreprises.filter((e) => !e.archivee);
  const employes = data.employes.filter((e) => {
    if (!e.actif) return false;
    if (entrepriseId === "toutes") return true;
    return e.entrepriseId === entrepriseId;
  });

  const soldes = useMemo(
    () =>
      employes
        .map((e) => soldeEmploye(e, mois, data.paiements, data.ajustements))
        .sort((a, b) => b.resteAPayer - a.resteAPayer),
    [employes, mois, data.paiements, data.ajustements],
  );

  const t = totaux(soldes);
  const pct = t.du > 0 ? Math.min(100, Math.round((t.verse / t.du) * 100)) : 100;

  if (!ready) {
    return (
      <div className="space-y-4">
        <div className="skeleton h-16 rounded-2xl" />
        <div className="grid gap-3 sm:grid-cols-4">
          {[1, 2, 3, 4].map((i) => (
            <div key={i} className="skeleton h-28 rounded-[28px]" />
          ))}
        </div>
      </div>
    );
  }

  return (
    <div>
      <PageHeader
        kicker="Vue du mois"
        title={labelMois(mois)}
        subtitle="Le reste à payer se recalcule à chaque versement. Rien à saisir à la main."
        actions={
          <div className="flex flex-wrap gap-2">
            <MonthPicker />
            <ButtonLink href="/paiements/nouveau" variant="gold">
              <Wallet className="size-4" />
              Enregistrer un paiement
            </ButtonLink>
          </div>
        }
      />

      {entreprises.length === 0 ? (
        <EmptyState
          title="Ajoutez votre première entreprise"
          body="Ensuite, vous pourrez y rattacher des employés et suivre ce que vous leur devez."
          action={
            <ButtonLink href="/entreprises/nouvelle">
              Créer une entreprise
            </ButtonLink>
          }
        />
      ) : (
        <>
          <div className="mb-5 flex gap-2 overflow-x-auto pb-1">
            <FilterChip
              on={entrepriseId === "toutes"}
              onClick={() => setEntrepriseId("toutes")}
            >
              Toutes
            </FilterChip>
            {entreprises.slice(0, 7).map((e) => (
              <FilterChip
                key={e.id}
                on={entrepriseId === e.id}
                onClick={() => setEntrepriseId(e.id)}
              >
                {e.nom}
              </FilterChip>
            ))}
          </div>

          <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
            <Kpi label="Total dû" value={formatXof(t.du)} hint="Salaires + primes − retenues" />
            <Kpi label="Déjà versé" value={formatXof(t.verse)} hint={`${pct} % du mois`} />
            <Kpi label="Reste à payer" value={formatXof(t.reste)} hint="Ce qui reste dans la caisse à sortir" accent />
            <Kpi
              label="Fiches incomplètes"
              value={String(t.impayes)}
              hint={t.impayes === 0 ? "Tout le monde est à jour" : "Impayés ou partiels"}
            />
          </div>

          <Card className="mt-4">
            <div className="mb-2 flex items-center justify-between text-sm">
              <span className="font-medium">Avancement du mois</span>
              <span className="text-muted">{pct} %</span>
            </div>
            <ProgressBar value={pct} />
          </Card>

          <div className="mt-8 flex items-end justify-between">
            <h2 className="font-[family-name:var(--font-display)] text-2xl">
              Employés du mois
            </h2>
            <Link href="/employes" className="inline-flex min-h-11 items-center text-sm text-gold">
              Voir tous <ArrowRight className="ml-1 size-4" />
            </Link>
          </div>

          {soldes.length === 0 ? (
            <div className="mt-4">
              <EmptyState
                title="Aucun employé actif ici"
                body="Ajoutez un salarié pour commencer à suivre son solde."
                action={
                  <ButtonLink href="/employes/nouveau">Ajouter un employé</ButtonLink>
                }
              />
            </div>
          ) : (
            <ul className="mt-4 space-y-3">
              {soldes.map((s) => {
                const ent = data.entreprises.find((e) => e.id === s.employe.entrepriseId);
                return (
                  <li key={s.employe.id}>
                    <Link
                      href={`/employes/${s.employe.id}`}
                      className="flex min-h-[72px] items-center gap-3 rounded-[24px] border border-[var(--card-edge)] bg-card px-4 py-3 shadow-lift"
                    >
                      <span className="flex size-11 shrink-0 items-center justify-center rounded-2xl bg-[#efe6d6] text-sm font-semibold">
                        {initials(s.employe.nom)}
                      </span>
                      <span className="min-w-0 flex-1">
                        <span className="block truncate font-medium">{s.employe.nom}</span>
                        <span className="block truncate text-xs text-muted">
                          {ent?.nom} · {s.employe.poste}
                        </span>
                        <span className="mt-2 block max-w-xs">
                          <ProgressBar value={progression(s)} />
                        </span>
                      </span>
                      <span className="text-right">
                        <BadgeStatut statut={s.statut} />
                        <span className="mt-1 block text-sm font-medium">
                          {s.resteAPayer > 0
                            ? formatXof(s.resteAPayer)
                            : s.resteAPayer < 0
                              ? formatXof(-s.resteAPayer)
                              : "À jour"}
                        </span>
                      </span>
                    </Link>
                  </li>
                );
              })}
            </ul>
          )}
        </>
      )}
    </div>
  );
}

function FilterChip({
  on,
  children,
  onClick,
}: {
  on: boolean;
  children: React.ReactNode;
  onClick: () => void;
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      className={`min-h-11 shrink-0 rounded-full px-4 text-sm font-medium ${
        on ? "bg-ink text-[#f6efe4]" : "bg-white/70 text-ink border border-[var(--card-edge)]"
      }`}
    >
      {children}
    </button>
  );
}

function Kpi({
  label,
  value,
  hint,
  accent,
}: {
  label: string;
  value: string;
  hint: string;
  accent?: boolean;
}) {
  return (
    <Card className={accent ? "bg-forest text-[#f4efe6]" : ""}>
      <p className={`text-xs font-semibold uppercase tracking-[0.14em] ${accent ? "text-[#d7c4a0]" : "text-muted"}`}>
        {label}
      </p>
      <p className="mt-2 font-[family-name:var(--font-display)] text-2xl">{value}</p>
      <p className={`mt-1 text-xs ${accent ? "text-[#d7c4a0]" : "text-muted"}`}>{hint}</p>
    </Card>
  );
}
