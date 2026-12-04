"use client";

import Link from "next/link";
import type { ButtonHTMLAttributes, InputHTMLAttributes, ReactNode, SelectHTMLAttributes, TextareaHTMLAttributes } from "react";
import { labelStatut } from "@/lib/format";
import type { StatutPaiement } from "@/lib/types";

export function Button({
  children,
  variant = "primary",
  className = "",
  loading,
  ...props
}: ButtonHTMLAttributes<HTMLButtonElement> & {
  variant?: "primary" | "secondary" | "ghost" | "danger" | "gold";
  loading?: boolean;
}) {
  const base =
    "pressable inline-flex items-center justify-center gap-2 rounded-2xl px-5 text-[15px] font-medium tracking-tight transition active:scale-[0.98] disabled:opacity-50 disabled:pointer-events-none";
  const styles = {
    primary: "bg-ink text-[#f6efe4] hover:bg-[#2a241c]",
    gold: "bg-gold text-white hover:bg-[#825820]",
    secondary: "bg-white/80 text-ink border border-[var(--card-edge)] hover:bg-white",
    ghost: "bg-transparent text-ink hover:bg-black/5",
    danger: "bg-[#9b2c2c] text-white hover:bg-[#7f1d1d]",
  };
  return (
    <button className={`${base} ${styles[variant]} ${className}`} {...props}>
      {loading ? "Un instant…" : children}
    </button>
  );
}

export function ButtonLink({
  href,
  children,
  variant = "primary",
  className = "",
}: {
  href: string;
  children: ReactNode;
  variant?: "primary" | "secondary" | "ghost" | "gold";
  className?: string;
}) {
  const base =
    "pressable inline-flex items-center justify-center gap-2 rounded-2xl px-5 text-[15px] font-medium tracking-tight transition active:scale-[0.98]";
  const styles = {
    primary: "bg-ink text-[#f6efe4] hover:bg-[#2a241c]",
    gold: "bg-gold text-white hover:bg-[#825820]",
    secondary: "bg-white/80 text-ink border border-[var(--card-edge)] hover:bg-white",
    ghost: "bg-transparent text-ink hover:bg-black/5",
  };
  return (
    <Link href={href} className={`${base} ${styles[variant]} ${className}`}>
      {children}
    </Link>
  );
}

export function Field({
  label,
  hint,
  error,
  children,
}: {
  label: string;
  hint?: string;
  error?: string;
  children: ReactNode;
}) {
  return (
    <label className="flex flex-col gap-1.5 text-sm">
      <span className="font-medium text-ink/90">{label}</span>
      {children}
      {hint && !error ? <span className="text-xs text-muted">{hint}</span> : null}
      {error ? <span className="text-xs text-[#9b2c2c]">{error}</span> : null}
    </label>
  );
}

const control =
  "w-full min-h-12 rounded-2xl border border-[var(--card-edge)] bg-white/90 px-4 text-[16px] text-ink placeholder:text-muted/70 shadow-[inset_0_1px_0_rgba(255,255,255,0.8)]";

export function Input(props: InputHTMLAttributes<HTMLInputElement>) {
  return <input {...props} className={`${control} ${props.className ?? ""}`} />;
}

export function Textarea(props: TextareaHTMLAttributes<HTMLTextAreaElement>) {
  return (
    <textarea
      {...props}
      className={`${control} min-h-24 py-3 ${props.className ?? ""}`}
    />
  );
}

export function Select(props: SelectHTMLAttributes<HTMLSelectElement>) {
  return (
    <select {...props} className={`${control} ${props.className ?? ""}`}>
      {props.children}
    </select>
  );
}

export function Card({
  children,
  className = "",
}: {
  children: ReactNode;
  className?: string;
}) {
  return (
    <div
      className={`rounded-[28px] border border-[var(--card-edge)] bg-card p-5 shadow-lift ${className}`}
    >
      {children}
    </div>
  );
}

export function BadgeStatut({ statut }: { statut: StatutPaiement }) {
  const map: Record<StatutPaiement, string> = {
    solde: "bg-[#e4f3ea] text-[#1f6b4a]",
    partiel: "bg-[#f8ead2] text-[#8a5a12]",
    impaye: "bg-[#f8e2e2] text-[#9b2c2c]",
    "trop-percu": "bg-[#e4eaf3] text-[#2c4a6b]",
  };
  return (
    <span
      className={`inline-flex min-h-8 items-center rounded-full px-3 text-xs font-semibold ${map[statut]}`}
    >
      {labelStatut(statut)}
    </span>
  );
}

export function ProgressBar({ value }: { value: number }) {
  const v = Math.max(0, Math.min(100, value));
  return (
    <div
      className="h-2 w-full overflow-hidden rounded-full bg-[#ece4d6]"
      role="progressbar"
      aria-valuenow={v}
      aria-valuemin={0}
      aria-valuemax={100}
    >
      <div
        className="h-full rounded-full bg-forest transition-[width] duration-500"
        style={{ width: `${v}%` }}
      />
    </div>
  );
}

export function EmptyState({
  title,
  body,
  action,
  illustration,
}: {
  title: string;
  body: string;
  action?: ReactNode;
  illustration?: ReactNode;
}) {
  return (
    <Card className="flex flex-col items-center px-6 py-12 text-center">
      <div className="mb-5 text-gold">{illustration ?? <EmptyIllustration />}</div>
      <h3 className="font-[family-name:var(--font-display)] text-2xl">{title}</h3>
      <p className="mt-2 max-w-sm text-sm leading-6 text-muted">{body}</p>
      {action ? <div className="mt-6">{action}</div> : null}
    </Card>
  );
}

function EmptyIllustration() {
  return (
    <svg width="88" height="72" viewBox="0 0 88 72" fill="none" aria-hidden>
      <rect x="8" y="18" width="72" height="44" rx="12" stroke="currentColor" strokeWidth="2" />
      <path d="M20 34h48M20 44h28" stroke="currentColor" strokeWidth="2" strokeLinecap="round" />
      <circle cx="68" cy="18" r="10" fill="#e8d5b3" stroke="currentColor" strokeWidth="2" />
    </svg>
  );
}

export function ConfirmDialog({
  open,
  title,
  body,
  confirmLabel,
  cancelLabel = "Rester ici",
  danger,
  onConfirm,
  onCancel,
}: {
  open: boolean;
  title: string;
  body: string;
  confirmLabel: string;
  cancelLabel?: string;
  danger?: boolean;
  onConfirm: () => void;
  onCancel: () => void;
}) {
  if (!open) return null;
  return (
    <div className="fixed inset-0 z-50 flex items-end justify-center bg-black/40 p-4 sm:items-center">
      <div
        role="dialog"
        aria-modal
        className="w-full max-w-md rounded-[28px] bg-card p-6 shadow-lift"
      >
        <h2 className="font-[family-name:var(--font-display)] text-2xl">{title}</h2>
        <p className="mt-2 text-sm leading-6 text-muted">{body}</p>
        <div className="mt-6 flex flex-col gap-2 sm:flex-row-reverse">
          <Button
            variant={danger ? "danger" : "primary"}
            className="flex-1"
            onClick={onConfirm}
          >
            {confirmLabel}
          </Button>
          <Button variant="secondary" className="flex-1" onClick={onCancel}>
            {cancelLabel}
          </Button>
        </div>
      </div>
    </div>
  );
}

export function SkeletonBlock({ className = "" }: { className?: string }) {
  return <div className={`skeleton rounded-2xl ${className}`} />;
}

export function PageHeader({
  kicker,
  title,
  subtitle,
  actions,
}: {
  kicker?: string;
  title: string;
  subtitle?: string;
  actions?: ReactNode;
}) {
  return (
    <div className="mb-6 flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
      <div>
        {kicker ? (
          <p className="mb-1 text-xs font-semibold uppercase tracking-[0.18em] text-gold">
            {kicker}
          </p>
        ) : null}
        <h1 className="font-[family-name:var(--font-display)] text-[2rem] leading-tight text-ink sm:text-[2.4rem]">
          {title}
        </h1>
        {subtitle ? <p className="mt-1 max-w-xl text-sm text-muted">{subtitle}</p> : null}
      </div>
      {actions}
    </div>
  );
}

export function Pagination({
  page,
  pages,
  onPage,
}: {
  page: number;
  pages: number;
  onPage: (p: number) => void;
}) {
  if (pages <= 1) return null;
  return (
    <div className="mt-4 flex items-center justify-center gap-2">
      <Button
        variant="secondary"
        disabled={page === 1}
        onClick={() => onPage(page - 1)}
      >
        Page précédente
      </Button>
      <span className="text-sm text-muted">
        {page} / {pages}
      </span>
      <Button
        variant="secondary"
        disabled={page === pages}
        onClick={() => onPage(page + 1)}
      >
        Page suivante
      </Button>
    </div>
  );
}
