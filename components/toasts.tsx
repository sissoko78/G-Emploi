"use client";

import { CheckCircle2, CircleAlert, Info, TriangleAlert, X } from "lucide-react";
import { useApp, type ToastKind } from "@/lib/app-context";

const icons: Record<ToastKind, typeof Info> = {
  success: CheckCircle2,
  error: CircleAlert,
  warning: TriangleAlert,
  info: Info,
};

const tones: Record<ToastKind, string> = {
  success: "border-[#cfe6d8] bg-[#f3faf6] text-[#1f6b4a]",
  error: "border-[#f0c9c9] bg-[#fdf6f6] text-[#9b2c2c]",
  warning: "border-[#edd9b0] bg-[#fdf8ee] text-[#8a5a12]",
  info: "border-[#cdd8e6] bg-[#f4f7fb] text-[#2c4a6b]",
};

export function Toaster() {
  const { toasts, dismissToast } = useApp();
  return (
    <div className="pointer-events-none fixed top-4 right-4 z-[60] flex w-[min(100%-2rem,380px)] flex-col gap-2">
      {toasts.map((t) => {
        const Icon = icons[t.kind];
        return (
          <div
            key={t.id}
            role="status"
            className={`pointer-events-auto flex items-start gap-3 rounded-2xl border px-4 py-3 shadow-lift ${tones[t.kind]}`}
            style={{ animation: "toast-in 220ms ease-out" }}
          >
            <Icon className="mt-0.5 size-5 shrink-0" />
            <p className="flex-1 text-sm leading-5">{t.message}</p>
            <button
              type="button"
              className="pressable -mr-1 -mt-1 inline-flex size-11 items-center justify-center rounded-xl"
              aria-label="Fermer la notification"
              onClick={() => dismissToast(t.id)}
            >
              <X className="size-4" />
            </button>
          </div>
        );
      })}
    </div>
  );
}
