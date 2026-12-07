export type Role = "super_admin" | "proprietaire" | "gerant";

export type StatutPaiement = "solde" | "partiel" | "impaye" | "trop-percu";

export type ModePaiement =
  | "especes"
  | "orange-money"
  | "moov-money"
  | "virement"
  | "autre";

export type TypeAjustement = "prime" | "retenue" | "avance";

export type User = {
  id: string;
  nom: string;
  email: string;
  role: Role;
  motDePasse: string;
  entreprisesAutorisees: string[];
};

export type Entreprise = {
  id: string;
  /** Firebase UID du client propriétaire de cette entreprise. */
  ownerUid?: string;
  nom: string;
  secteur: string;
  adresse: string;
  telephone: string;
  archivee: boolean;
  creeLe: string;
};

export type Employe = {
  id: string;
  entrepriseId: string;
  nom: string;
  telephone: string;
  poste: string;
  salaireBase: number;
  dateEmbauche: string;
  actif: boolean;
  note: string;
};

export type TraceModification = {
  le: string;
  action: string;
  detail: string;
};

export type Paiement = {
  id: string;
  employeId: string;
  entrepriseId: string;
  montant: number;
  date: string;
  moisConcerne: string;
  mode: ModePaiement;
  note: string;
  creePar: string;
  annule: boolean;
  historique: TraceModification[];
};

export type Ajustement = {
  id: string;
  employeId: string;
  entrepriseId: string;
  moisConcerne: string;
  type: TypeAjustement;
  montant: number;
  motif: string;
};

export type AppData = {
  users: User[];
  entreprises: Entreprise[];
  employes: Employe[];
  paiements: Paiement[];
  ajustements: Ajustement[];
};

export type Session = {
  userId: string;
  lastActive: number;
};

export type SoldeEmploye = {
  employe: Employe;
  salaireBase: number;
  primes: number;
  retenues: number;
  avances: number;
  netDu: number;
  totalVerse: number;
  resteAPayer: number;
  statut: StatutPaiement;
};
