import Link from "next/link";

export function Logo({ href = "/tableau-de-bord", compact = false }: { href?: string; compact?: boolean }) {
  return (
    <Link href={href} className="inline-flex items-center gap-2.5" aria-label="Solde — accueil">
      <span className="inline-flex size-9 items-center justify-center rounded-xl bg-ink text-[#f6efe4]">
        <svg width="18" height="18" viewBox="0 0 18 18" fill="none" aria-hidden>
          <path d="M4 13V5h2.2c2.4 0 3.6 1.1 3.6 2.7 0 1-.5 1.8-1.4 2.2L12.8 13h-2.3L7.3 9.7H6V13H4Zm2-5.1h.9c1.1 0 1.7-.4 1.7-1.2 0-.8-.6-1.2-1.7-1.2H6v2.4Z" fill="currentColor" />
        </svg>
      </span>
      {compact ? null : (
        <span className="leading-tight">
          <span className="block font-[family-name:var(--font-display)] text-lg">Solde</span>
          <span className="block text-[10px] uppercase tracking-[0.16em] text-muted">
            Gestion des salariés
          </span>
        </span>
      )}
    </Link>
  );
}
