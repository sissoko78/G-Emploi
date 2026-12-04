"use client";

import Link from "next/link";
import { Card, PageHeader } from "@/components/ui";

const faqs = [
  {
    q: "Comment enregistrer un acompte ?",
    a: "Depuis Accueil, appuyez sur Enregistrer un paiement. Choisissez l’employé, le montant, le mode. Le reste à payer se met à jour tout de suite.",
  },
  {
    q: "Puis-je supprimer un employé ?",
    a: "Non, volontairement. Désactivez-le : l’historique des versements reste consultable.",
  },
  {
    q: "Comment est calculé le solde ?",
    a: "Net dû = salaire de base + primes − retenues. Reste = net dû − paiements du mois (hors paiements annulés).",
  },
  {
    q: "Et si je me trompe de montant ?",
    a: "Ouvrez la fiche, annulez le paiement. Une trace reste visible. Puis enregistrez le bon versement.",
  },
  {
    q: "L’application marche-t-elle hors ligne ?",
    a: "Les données déjà chargées sur cet appareil restent lisibles. Un bandeau vous prévient si le réseau part.",
  },
];

export default function AidePage() {
  return (
    <div className="max-w-2xl">
      <PageHeader
        kicker="Support"
        title="Aide"
        subtitle="Cinq réponses suffisent pour prendre Solde en main. Pour le reste, écrivez-nous."
      />
      <div className="space-y-3">
        {faqs.map((f) => (
          <Card key={f.q}>
            <h2 className="font-medium">{f.q}</h2>
            <p className="mt-2 text-sm leading-6 text-muted">{f.a}</p>
          </Card>
        ))}
      </div>
      <Card className="mt-4">
        <h2 className="font-medium">Se déconnecter</h2>
        <p className="mt-2 text-sm text-muted">
          Menu Plus (téléphone) ou bas de la colonne gauche (ordinateur), puis{" "}
          <strong>Se déconnecter</strong>. Une confirmation évite les gestes accidentels.
        </p>
        <Link href="/parametres" className="mt-3 inline-flex min-h-11 items-center text-sm text-gold">
          Ouvrir les paramètres
        </Link>
      </Card>
    </div>
  );
}
