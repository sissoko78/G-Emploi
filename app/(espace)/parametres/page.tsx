"use client";

import { useState } from "react";
import { Button, Card, ConfirmDialog, Field, Input, PageHeader, Select } from "@/components/ui";
import { useApp } from "@/lib/app-context";

export default function ParametresPage() {
  const { user, data, prefs, setPrefs, resetDemo, createCompanyAccount } = useApp();
  const [askReset, setAskReset] = useState(false);
  const [nom, setNom] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [entrepriseId, setEntrepriseId] = useState("");
  const [error, setError] = useState("");
  const [saving, setSaving] = useState(false);

  const companyAccounts = data.users.filter((account) => account.role === "proprietaire");

  const submitAccount = async (event: React.FormEvent) => {
    event.preventDefault();
    setError("");
    setSaving(true);
    const err = await createCompanyAccount(nom, email, password, entrepriseId);
    setSaving(false);
    if (err) {
      setError(err);
      return;
    }
    setNom("");
    setEmail("");
    setPassword("");
    setEntrepriseId("");
  };

  return (
    <div className="max-w-xl">
      <PageHeader
        kicker="Compte"
        title="Paramètres"
        subtitle="Peu d’options, volontairement. Le calcul des soldes n’est pas configurable."
      />
      {user?.role === "super_admin" ? (
        <>
          <Card className="mb-4">
            <h2 className="font-medium">Créer un compte chef d’entreprise</h2>
            <form className="mt-4 flex flex-col gap-4" onSubmit={submitAccount}>
              <Field label="Nom du chef d’entreprise" error={error || undefined}>
                <Input value={nom} onChange={(event) => setNom(event.target.value)} placeholder="Nom complet" />
              </Field>
              <Field label="Adresse e-mail">
                <Input type="email" value={email} onChange={(event) => setEmail(event.target.value)} placeholder="chef@entreprise.com" />
              </Field>
              <Field label="Mot de passe provisoire" hint="Au moins 6 caractères">
                <Input type="password" value={password} onChange={(event) => setPassword(event.target.value)} />
              </Field>
              <Field label="Entreprise">
                <Select value={entrepriseId} onChange={(event) => setEntrepriseId(event.target.value)}>
                  <option value="">Sélectionner une entreprise</option>
                  {data.entreprises.filter((entreprise) => !entreprise.archivee).map((entreprise) => (
                    <option key={entreprise.id} value={entreprise.id}>{entreprise.nom}</option>
                  ))}
                </Select>
              </Field>
              <Button type="submit" loading={saving}>
                Créer le compte
              </Button>
            </form>
          </Card>
          <Card className="mb-4">
            <h2 className="font-medium">Comptes chefs d’entreprise</h2>
            {companyAccounts.length === 0 ? (
              <p className="mt-2 text-sm text-muted">Aucun compte créé pour le moment.</p>
            ) : (
              <div className="mt-3 flex flex-col divide-y divide-[var(--card-edge)]">
                {companyAccounts.map((account) => (
                  <div key={account.id} className="py-3">
                    <p className="text-sm font-medium">{account.nom}</p>
                    <p className="text-xs text-muted">{account.email}</p>
                  </div>
                ))}
              </div>
            )}
          </Card>
        </>
      ) : null}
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
