"use client";

import { ChevronLeft, ChevronRight } from "lucide-react";
import { labelMois, shiftMois } from "@/lib/format";
import { useApp } from "@/lib/app-context";

export function MonthPicker() {
  const { mois, setMois } = useApp();
  return (
    <div className="inline-flex items-center gap-1 rounded-2xl border border-[var(--card-edge)] bg-white/80 p-1">
      <button
        type="button"
        className="pressable inline-flex size-11 items-center justify-center rounded-xl hover:bg-black/5"
        aria-label="Mois précédent"
        onClick={() => setMois(shiftMois(mois, -1))}
      >
        <ChevronLeft className="size-5" />
      </button>
      <span className="min-w-[9.5rem] text-center text-sm font-medium capitalize">
        {labelMois(mois)}
      </span>
      <button
        type="button"
        className="pressable inline-flex size-11 items-center justify-center rounded-xl hover:bg-black/5"
        aria-label="Mois suivant"
        onClick={() => setMois(shiftMois(mois, 1))}
      >
        <ChevronRight className="size-5" />
      </button>
    </div>
  );
}
