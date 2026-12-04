import type {
  Ajustement,
  Employe,
  Paiement,
  SoldeEmploye,
  StatutPaiement,
} from "./types";

export function statutDepuisReste(
  verse: number,
  netDu: number,
): StatutPaiement {
  if (verse === 0) return "impaye";
  if (verse > netDu) return "trop-percu";
  if (verse === netDu) return "solde";
  return "partiel";
}

export function soldeEmploye(
  employe: Employe,
  mois: string,
  paiements: Paiement[],
  ajustements: Ajustement[],
): SoldeEmploye {
  const aj = ajustements.filter(
    (a) => a.employeId === employe.id && a.moisConcerne === mois,
  );
  const primes = aj
    .filter((a) => a.type === "prime")
    .reduce((s, a) => s + a.montant, 0);
  const retenues = aj
    .filter((a) => a.type === "retenue")
    .reduce((s, a) => s + a.montant, 0);
  const avances = aj
    .filter((a) => a.type === "avance")
    .reduce((s, a) => s + a.montant, 0);
  const netDu = employe.salaireBase + primes - retenues;
  const totalVerse = paiements
    .filter(
      (p) =>
        p.employeId === employe.id &&
        p.moisConcerne === mois &&
        !p.annule,
    )
    .reduce((s, p) => s + p.montant, 0);
  const resteAPayer = netDu - totalVerse;
  return {
    employe,
    salaireBase: employe.salaireBase,
    primes,
    retenues,
    avances,
    netDu,
    totalVerse,
    resteAPayer,
    statut: statutDepuisReste(totalVerse, netDu),
  };
}

export function totaux(
  soldes: SoldeEmploye[],
): { du: number; verse: number; reste: number; impayes: number } {
  return soldes.reduce(
    (acc, s) => {
      acc.du += s.netDu;
      acc.verse += s.totalVerse;
      acc.reste += Math.max(0, s.resteAPayer);
      if (s.statut === "impaye" || s.statut === "partiel") acc.impayes += 1;
      return acc;
    },
    { du: 0, verse: 0, reste: 0, impayes: 0 },
  );
}

export function progression(solde: SoldeEmploye): number {
  if (solde.netDu <= 0) return solde.totalVerse > 0 ? 100 : 100;
  return Math.min(100, Math.round((solde.totalVerse / solde.netDu) * 100));
}
