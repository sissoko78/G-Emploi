"use client";

import { useState } from "react";
import { Button, Card, ConfirmDialog, PageHeader } from "@/components/ui";
import { useApp } from "@/lib/app-context";

export default function ParametresPage() {
  const { user, prefs, setPrefs, resetDemo } = useApp();
  const [askReset, setAskReset] = useState(false);

  return (
    <div className="max-w-xl">
      <PageHeader
        kicker="Compte"
        title="Paramètres"
        subtitle="Peu d’options, volontairement. Le calcul des soldes n’est pas configurable."
      />
      <Card>
        <h2 className="font-medium">Profil</h2>
        <p className="mt-2 text-sm">{user?.nom}</p>
        <p className="text-sm text-muted">{user?.email}</p>
        <p className="mt-1 text-xs uppercase tracking-wider text-gold">{user?.role}</p>
      </Card>
      <Card className="mt-4">
        <h2 className="font-medium">Sécurité</h2>
        <label className="mt-4 flex min-h-14 items-center justify-between gap-4">
          <span>
            <span className="block text-sm font-medium">Déconnexion après inactivité</span>
            <span className="text-xs text-muted">
              Au-delà de 45 minutes sans geste, la session se ferme.
            </span>
          </span>
          <input
            type="checkbox"
            className="size-6 accent-[var(--forest)]"
            checked={prefs.inactivityLogout}
            onChange={(e) => setPrefs({ inactivityLogout: e.target.checked })}
          />
        </label>
        <label className="mt-2 flex min-h-14 items-center justify-between gap-4">
          <span>
            <span className="block text-sm font-medium">Reporter le reste au mois suivant</span>
            <span className="text-xs text-muted">
              Option mémorisée. Le calcul actuel reste mois par mois.
            </span>
          </span>
          <input
            type="checkbox"
            className="size-6 accent-[var(--forest)]"
            checked={prefs.reportReste}
            onChange={(e) => setPrefs({ reportReste: e.target.checked })}
          />
        </label>
      </Card>
      <Card className="mt-4">
        <h2 className="font-medium">Données de démonstration</h2>
        <p className="mt-2 text-sm text-muted">
          Restaure les entreprises et employés d’exemple. Utile pour une formation.
        </p>
        <Button variant="secondary" className="mt-4" onClick={() => setAskReset(true)}>
          Restaurer la démo
        </Button>
      </Card>
      <ConfirmDialog
        open={askReset}
        title="Restaurer les données d’exemple ?"
        body="Les saisies locales seront remplacées par le jeu de démonstration."
        confirmLabel="Restaurer la démo"
        danger
        onCancel={() => setAskReset(false)}
        onConfirm={() => {
          resetDemo();
          setAskReset(false);
        }}
      />
    </div>
  );
}
