"use client";

import { useEffect, useState } from "react";
import { ConfirmDialog } from "./ui";

export function useUnsavedGuard(dirty: boolean) {
  const [open, setOpen] = useState(false);
  const [proceed, setProceed] = useState<(() => void) | null>(null);

  useEffect(() => {
    const onBeforeUnload = (e: BeforeUnloadEvent) => {
      if (!dirty) return;
      e.preventDefault();
      e.returnValue = "";
    };
    window.addEventListener("beforeunload", onBeforeUnload);
    return () => window.removeEventListener("beforeunload", onBeforeUnload);
  }, [dirty]);

  const requestLeave = (fn: () => void) => {
    if (!dirty) {
      fn();
      return;
    }
    setProceed(() => fn);
    setOpen(true);
  };

  const dialog = (
    <ConfirmDialog
      open={open}
      title="Quitter sans enregistrer ?"
      body="Les informations saisies seront perdues. Restez sur la page pour les conserver."
      confirmLabel="Quitter sans enregistrer"
      cancelLabel="Continuer la saisie"
      danger
      onCancel={() => {
        setOpen(false);
        setProceed(null);
      }}
      onConfirm={() => {
        setOpen(false);
        proceed?.();
      }}
    />
  );

  return { requestLeave, dialog };
}
