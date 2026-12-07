"use client";

import Link from "next/link";
import { useState } from "react";
import { Logo } from "@/components/logo";
import { Button, Card, Field, Input } from "@/components/ui";
import { useApp } from "@/lib/app-context";
import { erreurs } from "@/lib/copy";

export default function ResetPage() {
  const { resetPassword } = useApp();
  const [email, setEmail] = useState("");
  const [error, setError] = useState("");
  const [sent, setSent] = useState(false);
  const [loading, setLoading] = useState(false);

  const onSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!email.includes("@")) {
      setError(erreurs.emailInvalide);
      return;
    }
    setLoading(true);
    const err = await resetPassword(email);
    setLoading(false);
    if (err) {
      setError(err);
      return;
    }
    setSent(true);
  };

  return (
    <div className="grain flex min-h-dvh flex-col items-center px-4 py-10">
      <Logo href="/" />
      <Card className="mt-10 w-full max-w-md">
        <h1 className="font-[family-name:var(--font-display)] text-3xl">
          Réinitialiser le mot de passe
        </h1>
        <p className="mt-2 text-sm text-muted">
          Saisissez l’e-mail du compte. Firebase envoie un lien pour choisir un
          nouveau mot de passe.
        </p>
        {sent ? (
          <p className="mt-6 text-sm leading-6">
            Si un compte existe pour cette adresse, un e-mail vient d’être
            envoyé. Pensez à regarder les indésirables.
          </p>
        ) : (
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
            <Button type="submit" loading={loading}>
              Envoyer le lien de réinitialisation
            </Button>
          </form>
        )}
        <Link href="/connexion" className="mt-5 inline-block text-sm text-gold">
          Retour à la connexion
        </Link>
      </Card>
    </div>
  );
}
