import type { Metadata, Viewport } from "next";
import { Suspense } from "react";
import { Fraunces, Geist, Geist_Mono } from "next/font/google";
import { AppProvider, AuthGate } from "@/lib/app-context";
import { Toaster } from "@/components/toasts";
import "./globals.css";

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

const display = Fraunces({
  variable: "--font-display",
  subsets: ["latin"],
});

export const metadata: Metadata = {
  title: "Solde — Gestion des salariés",
  description:
    "Suivez ce que vous devez et ce que vous avez déjà versé, pour chaque employé et chaque entreprise.",
  applicationName: "Solde",
  manifest: "/manifest.json",
  appleWebApp: { capable: true, title: "Solde", statusBarStyle: "default" },
};

export const viewport: Viewport = {
  themeColor: "#f4efe6",
  width: "device-width",
  initialScale: 1,
  maximumScale: 1,
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html
      lang="fr"
      className={`${geistSans.variable} ${geistMono.variable} ${display.variable} h-full antialiased`}
    >
      <body className="min-h-full">
        <Suspense fallback={null}>
          <AppProvider>
            <AuthGate>
              {children}
              <Toaster />
            </AuthGate>
          </AppProvider>
        </Suspense>
      </body>
    </html>
  );
}
