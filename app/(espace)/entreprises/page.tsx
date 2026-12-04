"use client";

import Link from "next/link";
import { Building2 } from "lucide-react";
import { ButtonLink, Card, EmptyState, PageHeader } from "@/components/ui";
import { useApp } from "@/lib/app-context";
import { soldeEmploye, totaux } from "@/lib/calcul";
import { formatXof } from "@/lib/format";

export default function EntreprisesPage() {
  const { data, mois } = useApp();
  const list = [...data.entreprises].sort((a, b) => Number(a.archivee) - Number(b.archivee));

  return (
    <div>
      <PageHeader
        kicker="Organisation"
        title="Entreprises"
        subtitle="Chaque entreprise a ses employés et son propre reste à payer."
        actions={
          <ButtonLink href="/entreprises/nouvelle">Créer une entreprise</ButtonLink>
        }
      />
      {list.length === 0 ? (
        <EmptyState
          title="Aucune entreprise pour l’instant"
          body="Créez la première : nom, secteur, téléphone. Deux minutes."
          action={<ButtonLink href="/entreprises/nouvelle">Créer une entreprise</ButtonLink>}
        />
      ) : (
        <ul className="grid gap-4 md:grid-cols-2">
          {list.map((e) => {
            const emps = data.employes.filter((x) => x.entrepriseId === e.id && x.actif);
            const t = totaux(
              emps.map((emp) =>
                soldeEmploye(emp, mois, data.paiements, data.ajustements),
              ),
            );
            return (
              <li key={e.id}>
                <Link href={`/entreprises/${e.id}`}>
                  <Card className={e.archivee ? "opacity-60" : ""}>
                    <div className="flex items-start justify-between gap-3">
                      <div className="flex items-center gap-3">
                        <span className="flex size-11 items-center justify-center rounded-2xl bg-[#efe6d6]">
                          <Building2 className="size-5 text-gold" />
                        </span>
                        <div>
                          <h2 className="font-medium">{e.nom}</h2>
                          <p className="text-xs text-muted">
                            {e.secteur} · {emps.length} employé{emps.length > 1 ? "s" : ""}
                          </p>
                        </div>
                      </div>
                      {e.archivee ? (
                        <span className="text-xs text-muted">Archivée</span>
                      ) : null}
                    </div>
                    <div className="mt-5 grid grid-cols-3 gap-2 text-sm">
                      <Mini k="Dû" v={formatXof(t.du)} />
                      <Mini k="Versé" v={formatXof(t.verse)} />
                      <Mini k="Reste" v={formatXof(t.reste)} />
                    </div>
                  </Card>
                </Link>
              </li>
            );
          })}
        </ul>
      )}
    </div>
  );
}

function Mini({ k, v }: { k: string; v: string }) {
  return (
    <div>
      <p className="text-[11px] uppercase tracking-wider text-muted">{k}</p>
      <p className="font-medium">{v}</p>
    </div>
  );
}
