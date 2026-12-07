"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import {
  Building2,
  CircleHelp,
  Download,
  LayoutDashboard,
  LogOut,
  MoreHorizontal,
  Plus,
  Settings,
  Users,
  Wallet,
  WifiOff,
} from "lucide-react";
import { useEffect, useState } from "react";
import { useApp } from "@/lib/app-context";
import { Logo } from "./logo";
import { ConfirmDialog } from "./ui";

const primary = [
  { href: "/tableau-de-bord", label: "Accueil", icon: LayoutDashboard },
  { href: "/employes", label: "Employés", icon: Users },
  { href: "/paiements/nouveau", label: "Payer", icon: Wallet },
];

const moreItems = [
  { href: "/entreprises", label: "Entreprises", icon: Building2 },
  { href: "/ajustements/nouveau", label: "Prime / retenue", icon: Plus },
  { href: "/exports", label: "Exports", icon: Download },
  { href: "/parametres", label: "Paramètres", icon: Settings },
  { href: "/aide", label: "Aide", icon: CircleHelp },
];

export function AppShell({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const router = useRouter();
  const { user, ready, logout, touch } = useApp();
  const [more, setMore] = useState(false);
  const [bye, setBye] = useState(false);
  const [offline, setOffline] = useState(false);

  useEffect(() => {
    const on = () => touch();
    window.addEventListener("click", on);
    window.addEventListener("keydown", on);
    return () => {
      window.removeEventListener("click", on);
      window.removeEventListener("keydown", on);
    };
  }, [touch]);

  useEffect(() => {
    setMore(false);
  }, [pathname]);

  useEffect(() => {
    const sync = () => setOffline(!navigator.onLine);
    sync();
    window.addEventListener("online", sync);
    window.addEventListener("offline", sync);
    return () => {
      window.removeEventListener("online", sync);
      window.removeEventListener("offline", sync);
    };
  }, []);

  if (!ready || !user) {
    return (
      <div className="mx-auto max-w-md px-4 py-16">
        <div className="skeleton mb-4 h-10 w-40 rounded-2xl" />
        <div className="skeleton h-48 rounded-[28px]" />
      </div>
    );
  }

  const navClass = (href: string, extra = false) => {
    const active = pathname === href || (href !== "/tableau-de-bord" && pathname.startsWith(href) && href !== "/paiements/nouveau");
    const pay = href === "/paiements/nouveau" && pathname.startsWith("/paiements");
    const on = extra ? false : active || pay;
    return `flex min-h-12 items-center gap-3 rounded-2xl px-3 text-sm font-medium ${
      on ? "bg-ink text-[#f6efe4]" : "text-ink/80 hover:bg-black/5"
    }`;
  };

  return (
    <div className="grain min-h-dvh">
      <aside className="no-print fixed top-0 left-0 hidden h-dvh w-[272px] flex-col border-r border-[var(--card-edge)] bg-[#f7f1e8]/90 p-5 backdrop-blur md:flex">
        <Logo />
        <nav className="mt-10 flex flex-col gap-1" aria-label="Navigation principale">
          {primary.map((item) => (
            <Link key={item.href} href={item.href} className={navClass(item.href)}>
              <item.icon className="size-5" />
              {item.label === "Payer" ? "Enregistrer un paiement" : item.label}
            </Link>
          ))}
          <p className="mt-6 mb-1 px-3 text-[10px] font-semibold uppercase tracking-[0.18em] text-muted">
            Plus
          </p>
          {moreItems.map((item) => (
            <Link key={item.href} href={item.href} className={navClass(item.href)}>
              <item.icon className="size-5" />
              {item.label}
            </Link>
          ))}
        </nav>
        <div className="mt-auto rounded-2xl border border-[var(--card-edge)] bg-white/70 p-3">
          <p className="text-sm font-medium">{user.nom}</p>
          <p className="text-xs text-muted">{user.email}</p>
          <button
            type="button"
            className="mt-3 flex min-h-11 w-full items-center gap-2 rounded-xl px-2 text-sm text-[#9b2c2c] hover:bg-[#f8e2e2]"
            onClick={() => setBye(true)}
          >
            <LogOut className="size-4" />
            Se déconnecter
          </button>
        </div>
      </aside>

      <header className="no-print sticky top-0 z-30 flex items-center justify-between border-b border-[var(--card-edge)] bg-[#f4efe6]/90 px-4 py-3 backdrop-blur md:hidden">
        <Logo compact />
        <p className="truncate text-sm font-medium">{user.nom.split(" ")[0]}</p>
      </header>

      <main className="px-4 pb-28 pt-6 md:ml-[272px] md:px-10 md:pb-12">
        {offline ? (
          <div className="mb-4 flex min-h-12 items-center gap-2 rounded-2xl border border-[#edd9b0] bg-[#fdf8ee] px-4 text-sm text-[#8a5a12]">
            <WifiOff className="size-4" />
            Pas de réseau. Vos données déjà enregistrées restent visibles.
          </div>
        ) : null}
        {children}
      </main>

      <nav
        className="no-print fixed right-0 bottom-0 left-0 z-30 grid grid-cols-4 border-t border-[var(--card-edge)] bg-[#f7f1e8]/95 px-2 py-2 backdrop-blur md:hidden"
        aria-label="Navigation mobile"
      >
        {primary.map((item) => {
          const on =
            pathname === item.href ||
            (item.href === "/paiements/nouveau" && pathname.startsWith("/paiements"));
          return (
            <Link
              key={item.href}
              href={item.href}
              className={`flex min-h-14 flex-col items-center justify-center gap-1 rounded-2xl text-[11px] font-medium ${
                on ? "text-gold" : "text-muted"
              }`}
            >
              <item.icon className="size-5" />
              {item.label}
            </Link>
          );
        })}
        <button
          type="button"
          className={`flex min-h-14 flex-col items-center justify-center gap-1 rounded-2xl text-[11px] font-medium ${
            more ? "text-gold" : "text-muted"
          }`}
          onClick={() => setMore((v) => !v)}
        >
          <MoreHorizontal className="size-5" />
          Plus
        </button>
      </nav>

      {more ? (
        <div className="no-print fixed inset-0 z-40 md:hidden">
          <button
            className="absolute inset-0 bg-black/30"
            aria-label="Fermer le menu"
            onClick={() => setMore(false)}
          />
          <div className="absolute right-0 bottom-20 left-0 mx-3 rounded-[28px] border border-[var(--card-edge)] bg-card p-3 shadow-lift">
            {moreItems.map((item) => (
              <Link
                key={item.href}
                href={item.href}
                className="flex min-h-12 items-center gap-3 rounded-2xl px-3 text-sm"
              >
                <item.icon className="size-5 text-gold" />
                {item.label}
              </Link>
            ))}
            <button
              type="button"
              className="flex min-h-12 w-full items-center gap-3 rounded-2xl px-3 text-sm text-[#9b2c2c]"
              onClick={() => {
                setMore(false);
                setBye(true);
              }}
            >
              <LogOut className="size-5" />
              Se déconnecter
            </button>
          </div>
        </div>
      ) : null}

      <ConfirmDialog
        open={bye}
        title="Se déconnecter ?"
        body="Vos données restent enregistrées sur cet appareil. Vous pourrez vous reconnecter à tout moment."
        confirmLabel="Se déconnecter"
        cancelLabel="Rester connecté"
        danger
        onCancel={() => setBye(false)}
        onConfirm={() => {
          setBye(false);
          void logout().then(() => router.replace("/connexion"));
        }}
      />
    </div>
  );
}
