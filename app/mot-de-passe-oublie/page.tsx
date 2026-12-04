"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { Logo } from "@/components/logo";
import { Button, Card, Field, Input } from "@/components/ui";
import { useApp } from "@/lib/app-context";
import { erreurs } from "@/lib/copy";

export default function ResetPage() {
  const { resetPassword } = useApp();
  const router = useRouter();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");

  const onSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!email.includes("@")) {
      setError(erreurs.emailInvalide);
      return;
    }
    if (password.length < 6) {
      setError(erreurs.motDePasseCourt);
      return;
    }
    resetPassword(email, password);
    router.replace("/connexion");
  };

  return (
    <div className="grain flex min-h-dvh flex-col items-center px-4 py-10">
      <Logo href="/" />
      <Card className="mt-10 w-full max-w-md">
        <h1 className="font-[family-name:var(--font-display)] text-3xl">
          Réinitialiser le mot de passe
        </h1>
        <p className="mt-2 text-sm text-muted">
          En production, un e-mail serait envoyé. Ici, choisissez un nouveau mot
          de passe tout de suite — vos soldes ne bougent pas.
        </p>
        <form className="mt-6 flex flex-col gap-4" onSubmit={onSubmit}>
          <Field label="Adresse e-mail" error={error}>
            <Input
              type="email"
              value={email}
              onChange={(e) => {
                setEmail(e.target.value);
                setError("");
              }}
            />
          </Field>
          <Field label="Nouveau mot de passe">
            <Input
              type="password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
            />
          </Field>
          <Button type="submit">Enregistrer le nouveau mot de passe</Button>
        </form>
        <Link href="/connexion" className="mt-5 inline-block text-sm text-gold">
          Retour à la connexion
        </Link>
      </Card>
    </div>
  );
}
