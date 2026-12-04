"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { Logo } from "@/components/logo";
import { Button, Card, Field, Input } from "@/components/ui";
import { useApp } from "@/lib/app-context";
import { erreurs } from "@/lib/copy";
import { DEMO_EMAIL, DEMO_PASSWORD } from "@/lib/seed";

export default function ConnexionPage() {
  const { login } = useApp();
  const router = useRouter();
  const [email, setEmail] = useState(DEMO_EMAIL);
  const [password, setPassword] = useState(DEMO_PASSWORD);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  const onSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!email.includes("@")) {
      setError(erreurs.emailInvalide);
      return;
    }
    setLoading(true);
    const err = login(email, password);
    setLoading(false);
    if (err) {
      setError(err);
      return;
    }
    router.replace("/tableau-de-bord");
  };

  return (
    <div className="grain flex min-h-dvh flex-col items-center px-4 py-10">
      <Logo href="/" />
      <Card className="mt-10 w-full max-w-md">
        <p className="text-xs font-semibold uppercase tracking-[0.18em] text-gold">
          Connexion
        </p>
        <h1 className="mt-2 font-[family-name:var(--font-display)] text-3xl">
          Accéder à vos soldes
        </h1>
        <p className="mt-2 text-sm text-muted">
          Un seul compte pour toutes vos entreprises.
        </p>
        <form className="mt-6 flex flex-col gap-4" onSubmit={onSubmit}>
          <Field label="Adresse e-mail" error={error && !password ? error : undefined}>
            <Input
              type="email"
              autoComplete="email"
              value={email}
              onChange={(e) => {
                setEmail(e.target.value);
                setError("");
              }}
              placeholder="vous@entreprise.com"
            />
          </Field>
          <Field label="Mot de passe" error={error || undefined}>
            <Input
              type="password"
              autoComplete="current-password"
              value={password}
              onChange={(e) => {
                setPassword(e.target.value);
                setError("");
              }}
            />
          </Field>
          <Button type="submit" loading={loading}>
            Se connecter
          </Button>
        </form>
        <div className="mt-5 flex flex-col gap-2 text-sm">
          <Link href="/mot-de-passe-oublie" className="text-gold underline-offset-4 hover:underline">
            Mot de passe oublié
          </Link>
          <p className="text-muted">
            Pas encore d’espace ?{" "}
            <Link href="/inscription" className="font-medium text-ink underline-offset-4 hover:underline">
              Créer un compte
            </Link>
          </p>
        </div>
      </Card>
    </div>
  );
}
