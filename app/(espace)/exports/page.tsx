"use client";

import dynamic from "next/dynamic";
import { useMemo, useState } from "react";
import { Button, Card, PageHeader, Select } from "@/components/ui";
import { MonthPicker } from "@/components/month-picker";
import { useApp } from "@/lib/app-context";
import { soldeEmploye, totaux } from "@/lib/calcul";
import { formatXof, labelMois, labelStatut } from "@/lib/format";

const PrintHint = dynamic(() => Promise.resolve(PrintPanel), {
  loading: () => <div className="skeleton mt-4 h-40 rounded-[28px]" />,
  ssr: false,
});

function PrintPanel({
  title,
  rows,
}: {
  title: string;
  rows: { nom: string; entreprise: string; du: string; verse: string; reste: string; statut: string }[];
}) {
  return (
    <Card className="mt-4 overflow-x-auto">
      <h2 className="font-[family-name:var(--font-display)] text-xl">{title}</h2>
      <table className="mt-4 w-full min-w-[640px] text-left text-sm">
        <thead className="text-xs uppercase tracking-wider text-muted">
          <tr>
            <th className="pb-2">Employé</th>
            <th>Entreprise</th>
            <th>Dû</th>
            <th>Versé</th>
            <th>Reste</th>
            <th>Statut</th>
          </tr>
        </thead>
        <tbody>
          {rows.map((r) => (
            <tr key={r.nom + r.entreprise} className="border-t border-[var(--card-edge)]">
              <td className="py-2">{r.nom}</td>
              <td>{r.entreprise}</td>
              <td>{r.du}</td>
              <td>{r.verse}</td>
              <td>{r.reste}</td>
              <td>{r.statut}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </Card>
  );
}

export default function ExportsPage() {
  const { data, mois, exportCsv } = useApp();
  const [entrepriseId, setEntrepriseId] = useState("toutes");

  const rows = useMemo(() => {
    return data.employes
      .filter((e) => e.actif)
      .filter((e) => entrepriseId === "toutes" || e.entrepriseId === entrepriseId)
      .map((e) => {
        const s = soldeEmploye(e, mois, data.paiements, data.ajustements);
        const ent = data.entreprises.find((x) => x.id === e.entrepriseId);
        return {
          nom: e.nom,
          entreprise: ent?.nom ?? "",
          du: formatXof(s.netDu),
          verse: formatXof(s.totalVerse),
          reste: formatXof(s.resteAPayer),
          statut: labelStatut(s.statut),
          raw: s,
        };
      });
  }, [data, mois, entrepriseId]);

  const t = totaux(rows.map((r) => r.raw));

  const download = () => {
    exportCsv(`solde-${mois}.csv`, [
      ["Employé", "Entreprise", "Net dû", "Versé", "Reste", "Statut"],
      ...rows.map((r) => [r.nom, r.entreprise, r.du, r.verse, r.reste, r.statut]),
      ["Total", "", formatXof(t.du), formatXof(t.verse), formatXof(t.reste), ""],
    ]);
  };

  return (
    <div>
      <PageHeader
        kicker="Rapports"
        title="Exports"
        subtitle="Téléchargez le récapitulatif du mois, ou imprimez-le en PDF depuis le navigateur."
        actions={<MonthPicker />}
      />
      <Card>
        <div className="flex flex-col gap-3 sm:flex-row sm:items-end">
          <div className="flex-1">
            <p className="mb-1 text-sm font-medium">Entreprise</p>
            <Select value={entrepriseId} onChange={(e) => setEntrepriseId(e.target.value)}>
              <option value="toutes">Toutes les entreprises</option>
              {data.entreprises.map((e) => (
                <option key={e.id} value={e.id}>
                  {e.nom}
                </option>
              ))}
            </Select>
          </div>
          <Button onClick={download}>Télécharger le CSV</Button>
          <Button variant="secondary" onClick={() => window.print()}>
            Imprimer / PDF
          </Button>
        </div>
        <p className="mt-3 text-sm text-muted">
          {rows.length} fiche{rows.length > 1 ? "s" : ""} · reste {formatXof(t.reste)}
        </p>
      </Card>
      <PrintHint title={`Récapitulatif — ${labelMois(mois)}`} rows={rows} />
    </div>
  );
}
