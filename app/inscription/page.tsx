"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { Logo } from "@/components/logo";
import { Button, Card, Field, Input } from "@/components/ui";
import { useApp } from "@/lib/app-context";
import { erreurs } from "@/lib/copy";

export default function InscriptionPage() {
  const { register } = useApp();
  const router = useRouter();
  const [nom, setNom] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [loading, setLoading] = useState(false);

  const onSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const next: Record<string, string> = {};
    if (!nom.trim()) next.nom = erreurs.champRequis("votre nom");
    if (!email.includes("@")) next.email = erreurs.emailInvalide;
    if (password.length < 6) next.password = erreurs.motDePasseCourt;
    setErrors(next);
    if (Object.keys(next).length) return;
    setLoading(true);
    const err = register(nom, email, password);
    setLoading(false);
    if (err) {
      setErrors({ email: err });
      return;
    }
    router.replace("/tableau-de-bord");
  };

  return (
    <div className="grain flex min-h-dvh flex-col items-center px-4 py-10">
      <Logo href="/" />
      <Card className="mt-10 w-full max-w-md">
        <p className="text-xs font-semibold uppercase tracking-[0.18em] text-gold">
          Étape 1 sur 2
        </p>
        <div className="mt-3 h-1.5 overflow-hidden rounded-full bg-[#ece4d6]">
          <div className="h-full w-1/2 rounded-full bg-forest" />
        </div>
        <h1 className="mt-5 font-[family-name:var(--font-display)] text-3xl">
          Créer votre espace
        </h1>
        <p className="mt-2 text-sm text-muted">
          Trois informations suffisent. Vous ajouterez les entreprises ensuite.
        </p>
        <form className="mt-6 flex flex-col gap-4" onSubmit={onSubmit}>
          <Field label="Votre nom" error={errors.nom}>
            <Input
              value={nom}
              onChange={(e) => setNom(e.target.value)}
              placeholder="Amadou Diallo"
              autoComplete="name"
            />
          </Field>
          <Field label="Adresse e-mail" error={errors.email}>
            <Input
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="vous@entreprise.com"
              autoComplete="email"
            />
          </Field>
          <Field
            label="Mot de passe"
            hint="Au moins 6 caractères. Conservez-le précieusement."
            error={errors.password}
          >
            <Input
              type="password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              autoComplete="new-password"
            />
          </Field>
          <Button type="submit" loading={loading}>
            Créer mon espace
          </Button>
        </form>
        <p className="mt-5 text-sm text-muted">
          Déjà un compte ?{" "}
          <Link href="/connexion" className="font-medium text-ink underline-offset-4 hover:underline">
            Se connecter
          </Link>
        </p>
      </Card>
    </div>
  );
}
