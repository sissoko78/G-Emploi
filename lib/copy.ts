export const CELEBRATIONS = [
  "Salaire soldé. Plus rien à verser ce mois-ci.",
  "Parfait — cet employé est à jour.",
  "Le mois est bouclé pour cette fiche.",
  "Compte soldé. Vous pouvez passer au suivant.",
];

export function celebrationAleatoire(): string {
  return CELEBRATIONS[Math.floor(Math.random() * CELEBRATIONS.length)];
}

export const erreurs = {
  emailInvalide: "Cette adresse e-mail ne semble pas correcte. Vérifiez-la et réessayez.",
  motDePasseCourt: "Le mot de passe doit contenir au moins 6 caractères.",
  identifiants: "E-mail ou mot de passe incorrect. Réessayez, ou réinitialisez le mot de passe.",
  emailDejaPris: "Un compte existe déjà avec cet e-mail. Connectez-vous plutôt.",
  champRequis: (label: string) => `Indiquez ${label} pour continuer.`,
  montantInvalide: "Le montant doit être un nombre positif.",
  employeManquant: "Choisissez d’abord un employé.",
  entrepriseManquante: "Choisissez d’abord une entreprise.",
  horsLigne: "Pas de connexion pour le moment. Vos dernières données restent visibles.",
  sessionExpiree: "Vous avez été déconnecté après une période d’inactivité. Reconnectez-vous pour continuer.",
  generic: "Quelque chose n’a pas fonctionné. Réessayez dans un instant.",
};

export const succes = {
  connexion: "Bon retour. Vos soldes du mois sont prêts.",
  inscription: "Compte créé. On commence par vos entreprises.",
  reset: "Si un compte existe, un lien a été préparé. En démo, le mot de passe a été réinitialisé.",
  paiement: "Paiement enregistré.",
  paiementAnnule: "Paiement annulé. Le solde a été recalculé.",
  paiementModifie: "Paiement mis à jour.",
  ajustement: (type: string) => `${type} ajouté(e) au solde du mois.`,
  employe: "Fiche employé enregistrée.",
  employeDesactive: "Employé désactivé. L’historique est conservé.",
  employeReactive: "Employé réactivé.",
  entreprise: "Entreprise enregistrée.",
  entrepriseArchivee: "Entreprise archivée. Les salariés restent consultables.",
  parametres: "Préférences enregistrées.",
  export: "Fichier prêt. Le téléchargement a commencé.",
  deconnexion: "Vous êtes déconnecté. À bientôt.",
};
