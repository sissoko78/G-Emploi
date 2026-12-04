import Link from "next/link";
import { Logo } from "@/components/logo";
import { ButtonLink, Card } from "@/components/ui";

export default function InscriptionPage() {
  return (
    <div className="grain flex min-h-dvh flex-col items-center px-4 py-10">
      <Logo href="/" />
      <Card className="mt-10 w-full max-w-md">
        <p className="text-xs font-semibold uppercase tracking-[0.18em] text-gold">
          Compte sur invitation
        </p>
        <h1 className="mt-2 font-[family-name:var(--font-display)] text-3xl">
          Accès réservé
        </h1>
        <p className="mt-3 text-sm leading-6 text-muted">
          Les comptes sont créés par le super administrateur. Connectez-vous avec les identifiants transmis par l’administrateur.
        </p>
        <ButtonLink href="/connexion" className="mt-6 w-full">
          Se connecter
        </ButtonLink>
        <Link href="/mot-de-passe-oublie" className="mt-4 block text-center text-sm text-gold">
          Mot de passe oublié
        </Link>
      </Card>
    </div>
  );
}
