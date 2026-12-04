"use client";

import Link from "next/link";
import { useMemo, useState } from "react";
import { Search } from "lucide-react";
import {
  BadgeStatut,
  ButtonLink,
  EmptyState,
  Input,
  PageHeader,
  Pagination,
  ProgressBar,
  Select,
} from "@/components/ui";
import { useApp } from "@/lib/app-context";
import { progression, soldeEmploye } from "@/lib/calcul";
import { formatXof, initials } from "@/lib/format";

const PAGE_SIZE = 20;

export default function EmployesPage() {
  const { data, mois } = useApp();
  const [q, setQ] = useState("");
  const [entrepriseId, setEntrepriseId] = useState("toutes");
  const [statut, setStatut] = useState("actifs");
  const [page, setPage] = useState(1);

  const filtered = useMemo(() => {
    return data.employes.filter((e) => {
      if (entrepriseId !== "toutes" && e.entrepriseId !== entrepriseId) return false;
      if (statut === "actifs" && !e.actif) return false;
      if (statut === "inactifs" && e.actif) return false;
      if (q.trim() && !e.nom.toLowerCase().includes(q.trim().toLowerCase())) return false;
      return true;
    });
  }, [data.employes, entrepriseId, statut, q]);

  const paginate = filtered.length > 50;
  const pages = paginate ? Math.ceil(filtered.length / PAGE_SIZE) : 1;
  const slice = paginate
    ? filtered.slice((page - 1) * PAGE_SIZE, page * PAGE_SIZE)
    : filtered;

  return (
    <div>
      <PageHeader
        kicker="Équipe"
        title="Employés"
        subtitle="Recherchez par nom. Filtrez par entreprise. L’historique n’est jamais effacé."
        actions={<ButtonLink href="/employes/nouveau">Ajouter un employé</ButtonLink>}
      />

      <div className="mb-5 grid gap-3 sm:grid-cols-[1fr_160px_140px]">
        <div className="relative">
          <Search className="pointer-events-none absolute top-3.5 left-4 size-4 text-muted" />
          <Input
            className="pl-11"
            placeholder="Rechercher un nom…"
            value={q}
            onChange={(e) => {
              setQ(e.target.value);
              setPage(1);
            }}
            aria-label="Rechercher un employé"
          />
        </div>
        <Select
          value={entrepriseId}
          onChange={(e) => {
            setEntrepriseId(e.target.value);
            setPage(1);
          }}
          aria-label="Filtrer par entreprise"
        >
          <option value="toutes">Toutes</option>
          {data.entreprises.map((e) => (
            <option key={e.id} value={e.id}>
              {e.nom}
            </option>
          ))}
        </Select>
        <Select
          value={statut}
          onChange={(e) => {
            setStatut(e.target.value);
            setPage(1);
          }}
          aria-label="Filtrer par statut"
        >
          <option value="actifs">Actifs</option>
          <option value="inactifs">Inactifs</option>
          <option value="tous">Tous</option>
        </Select>
      </div>

      {filtered.length === 0 ? (
        <EmptyState
          title={q ? "Aucun nom ne correspond" : "Aucun employé pour l’instant"}
          body={
            q
              ? "Essayez un autre nom, ou élargissez les filtres."
              : "Ajoutez un premier salarié pour suivre son solde mensuel."
          }
          action={
            q ? (
              <ButtonLink href="/employes" variant="secondary">
                Effacer la recherche
              </ButtonLink>
            ) : (
              <ButtonLink href="/employes/nouveau">Ajouter un employé</ButtonLink>
            )
          }
        />
      ) : (
        <>
          <ul className="space-y-2">
            {slice.map((e) => {
              const s = soldeEmploye(e, mois, data.paiements, data.ajustements);
              const ent = data.entreprises.find((x) => x.id === e.entrepriseId);
              return (
                <li key={e.id}>
                  <Link
                    href={`/employes/${e.id}`}
                    className="flex min-h-[68px] items-center gap-3 rounded-[22px] border border-[var(--card-edge)] bg-card px-4 py-3"
                  >
                    <span className="flex size-11 items-center justify-center rounded-2xl bg-[#efe6d6] text-sm font-semibold">
                      {initials(e.nom)}
                    </span>
                    <span className="min-w-0 flex-1">
                      <span className="block truncate font-medium">
                        {e.nom} {!e.actif ? <span className="text-xs text-muted">(inactif)</span> : null}
                      </span>
                      <span className="block truncate text-xs text-muted">
                        {ent?.nom} · {e.poste} · {formatXof(e.salaireBase)}
                      </span>
                      <span className="mt-2 block max-w-[220px]">
                        <ProgressBar value={progression(s)} />
                      </span>
                    </span>
                    <BadgeStatut statut={s.statut} />
                  </Link>
                </li>
              );
            })}
          </ul>
          <Pagination page={page} pages={pages} onPage={setPage} />
        </>
      )}
    </div>
  );
}
