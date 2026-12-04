import type { ModePaiement, StatutPaiement, TypeAjustement } from "./types";

const moisNoms = [
  "janvier",
  "février",
  "mars",
  "avril",
  "mai",
  "juin",
  "juillet",
  "août",
  "septembre",
  "octobre",
  "novembre",
  "décembre",
];

export function formatXof(n: number): string {
  const rounded = Math.round(n);
  const sign = rounded < 0 ? "−" : "";
  const abs = Math.abs(rounded).toString();
  const grouped = abs.replace(/\B(?=(\d{3})+(?!\d))/g, "\u00a0");
  return `${sign}${grouped} FCFA`;
}

export function moisActuel(): string {
  const d = new Date();
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}`;
}

export function labelMois(mois: string): string {
  const [y, m] = mois.split("-").map(Number);
  if (!y || !m) return mois;
  return `${moisNoms[m - 1]} ${y}`;
}

export function labelMoisCourt(mois: string): string {
  const [y, m] = mois.split("-").map(Number);
  if (!y || !m) return mois;
  const court = moisNoms[m - 1].slice(0, 3);
  return `${court}. ${y}`;
}

export function shiftMois(mois: string, delta: number): string {
  const [y, m] = mois.split("-").map(Number);
  const d = new Date(y, m - 1 + delta, 1);
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}`;
}

export function formatDate(iso: string): string {
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return iso;
  return d.toLocaleDateString("fr-FR", {
    day: "2-digit",
    month: "short",
    year: "numeric",
  });
}

export function aujourdHui(): string {
  const d = new Date();
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
}

export function initials(nom: string): string {
  return nom
    .split(" ")
    .filter(Boolean)
    .slice(0, 2)
    .map((p) => p[0]?.toUpperCase() ?? "")
    .join("");
}

export function labelMode(mode: ModePaiement): string {
  const map: Record<ModePaiement, string> = {
    especes: "Espèces",
    "orange-money": "Orange Money",
    "moov-money": "Moov Money",
    virement: "Virement",
    autre: "Autre",
  };
  return map[mode];
}

export function labelAjustement(type: TypeAjustement): string {
  const map: Record<TypeAjustement, string> = {
    prime: "Prime",
    retenue: "Retenue",
    avance: "Avance",
  };
  return map[type];
}

export function labelStatut(statut: StatutPaiement): string {
  const map: Record<StatutPaiement, string> = {
    solde: "Soldé",
    partiel: "Partiel",
    impaye: "Impayé",
    "trop-percu": "Trop-perçu",
  };
  return map[statut];
}
