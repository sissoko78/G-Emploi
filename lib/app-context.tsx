"use client";

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
  type ReactNode,
} from "react";
import { usePathname, useRouter } from "next/navigation";
import { celebrationAleatoire, erreurs, succes } from "./copy";
import { moisActuel } from "./format";
import { DEMO_EMAIL, seedData } from "./seed";
import { soldeEmploye } from "./calcul";
import {
  createUserWithEmailAndPassword,
  onAuthStateChanged,
  sendPasswordResetEmail,
  signInWithEmailAndPassword,
  signOut,
} from "firebase/auth";
import {
  firebaseEnabled,
  getFirebaseAuth,
  getSecondaryAuth,
  messageFirebase,
} from "./firebase";
import { mapToAppUser, readUserProfile, writeUserProfile } from "./user-profile";
import { loadCloudData, syncCloudData } from "./firebase-data";
import type {
  Ajustement,
  AppData,
  Employe,
  Entreprise,
  Paiement,
  Session,
  User,
} from "./types";

const STORAGE_KEY = "solde.app.v1";
const SESSION_KEY = "solde.app.session";
const PREFS_KEY = "solde.app.prefs";
const INACTIVITY_MS = 45 * 60 * 1000;

export type ToastKind = "success" | "error" | "warning" | "info";

export type Toast = {
  id: string;
  kind: ToastKind;
  message: string;
};

export type Prefs = {
  inactivityLogout: boolean;
  reportReste: boolean;
};

type AppContextValue = {
  ready: boolean;
  data: AppData;
  user: User | null;
  mois: string;
  setMois: (m: string) => void;
  prefs: Prefs;
  toasts: Toast[];
  toast: (kind: ToastKind, message: string) => void;
  dismissToast: (id: string) => void;
  login: (email: string, password: string) => Promise<string | null>;
  register: (nom: string, email: string, password: string) => string | null;
  createCompanyAccount: (
    nom: string,
    email: string,
    password: string,
    entrepriseId: string,
  ) => Promise<string | null>;
  resetPassword: (email: string, nouveau?: string) => Promise<string | null>;
  logout: () => Promise<void>;
  touch: () => void;
  setPrefs: (p: Partial<Prefs>) => void;
  saveEntreprise: (e: Omit<Entreprise, "id" | "creeLe"> & { id?: string }) => string;
  archiveEntreprise: (id: string, archivee: boolean) => void;
  saveEmploye: (e: Omit<Employe, "id"> & { id?: string }) => string;
  setEmployeActif: (id: string, actif: boolean) => void;
  addPaiement: (p: Omit<Paiement, "id" | "annule" | "historique" | "creePar">) => { id: string; solde: boolean };
  updatePaiement: (id: string, patch: Partial<Paiement>) => void;
  cancelPaiement: (id: string) => void;
  addAjustement: (a: Omit<Ajustement, "id">) => string;
  resetDemo: () => void;
  exportCsv: (filename: string, rows: string[][]) => void;
};

const AppContext = createContext<AppContextValue | null>(null);

function uid(prefix: string) {
  return `${prefix}-${crypto.randomUUID().slice(0, 8)}`;
}

function loadData(): AppData {
  const seed = seedData();
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (raw) {
      const loaded = JSON.parse(raw) as AppData;
      const admin = seed.users.find((candidate) => candidate.role === "super_admin");
      if (admin && !loaded.users.some((candidate) => candidate.email === admin.email)) {
        const next = { ...loaded, users: [...loaded.users, admin] };
        localStorage.setItem(STORAGE_KEY, JSON.stringify(next));
        return next;
      }
      return loaded;
    }
  } catch {
    /* ignore */
  }
  localStorage.setItem(STORAGE_KEY, JSON.stringify(seed));
  return seed;
}

function loadSession(): Session | null {
  try {
    const raw = localStorage.getItem(SESSION_KEY);
    if (!raw) return null;
    return JSON.parse(raw) as Session;
  } catch {
    return null;
  }
}

function loadPrefs(): Prefs {
  try {
    const raw = localStorage.getItem(PREFS_KEY);
    if (raw) return { inactivityLogout: true, reportReste: false, ...JSON.parse(raw) };
  } catch {
    /* ignore */
  }
  return { inactivityLogout: true, reportReste: false };
}

export function AppProvider({ children }: { children: ReactNode }) {
  const [ready, setReady] = useState(false);
  const [cloudReady, setCloudReady] = useState(false);
  const [data, setData] = useState<AppData>({
    users: [],
    entreprises: [],
    employes: [],
    paiements: [],
    ajustements: [],
  });
  const [user, setUser] = useState<User | null>(null);
  const [mois, setMois] = useState("2026-11");
  const [prefs, setPrefsState] = useState<Prefs>({
    inactivityLogout: true,
    reportReste: false,
  });
  const [toasts, setToasts] = useState<Toast[]>([]);
  const persistTimer = useRef<number | null>(null);
  const cloudTimer = useRef<number | null>(null);
  const cloudBaseline = useRef<AppData | null>(null);
  const cloudQueue = useRef<Promise<void>>(Promise.resolve());
  const dataRef = useRef(data);

  const persist = useCallback((next: AppData) => {
    dataRef.current = next;
    setData(next);
    if (persistTimer.current) window.clearTimeout(persistTimer.current);
    persistTimer.current = window.setTimeout(() => {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(next));
    }, 80);
  }, []);

  const toast = useCallback((kind: ToastKind, message: string) => {
    const id = uid("t");
    setToasts((prev) => [...prev.slice(-3), { id, kind, message }]);
    window.setTimeout(() => {
      setToasts((prev) => prev.filter((t) => t.id !== id));
    }, 4200);
  }, []);

  const dismissToast = useCallback((id: string) => {
    setToasts((prev) => prev.filter((t) => t.id !== id));
  }, []);

  const touch = useCallback(() => {
    const s = loadSession();
    if (!s) return;
    const next = { ...s, lastActive: Date.now() };
    localStorage.setItem(SESSION_KEY, JSON.stringify(next));
  }, []);

  const applyFirebaseUser = useCallback(
    async (fbUser: import("firebase/auth").User | null) => {
      if (!fbUser) {
        setCloudReady(false);
        cloudBaseline.current = null;
        setUser(null);
        localStorage.removeItem(SESSION_KEY);
        return;
      }
      const prefsNow = loadPrefs();
      const session = loadSession();
      if (
        prefsNow.inactivityLogout &&
        session &&
        session.userId === fbUser.uid &&
        Date.now() - session.lastActive > INACTIVITY_MS
      ) {
        const auth = getFirebaseAuth();
        if (auth) await signOut(auth);
        setCloudReady(false);
        cloudBaseline.current = null;
        localStorage.removeItem(SESSION_KEY);
        setUser(null);
        toast("info", erreurs.sessionExpiree);
        return;
      }
      let profile = null;
      try {
        profile = await readUserProfile(fbUser.uid);
      } catch {
        profile = null;
      }
      const mapped = mapToAppUser(fbUser, profile, dataRef.current.users);
      setCloudReady(false);
      cloudBaseline.current = null;
      const localData = dataRef.current;
      const cloudData = await loadCloudData(mapped);
      const migrationData =
        mapped.role === "super_admin" &&
        cloudData.entreprises.length === 0 &&
        localData.entreprises.length > 0
          ? { ...localData, users: cloudData.users }
          : cloudData;
      dataRef.current = migrationData;
      setData(migrationData);
      localStorage.setItem(STORAGE_KEY, JSON.stringify(migrationData));
      cloudBaseline.current = cloudData;
      setUser(mapped);
      setCloudReady(true);
      localStorage.setItem(
        SESSION_KEY,
        JSON.stringify({ userId: mapped.id, lastActive: Date.now() } satisfies Session),
      );
      try {
        await writeUserProfile(mapped);
      } catch {
        /* Auth OK même si Firestore refuse : on n’empêche pas la connexion */
      }
    },
    [toast],
  );

  useEffect(() => {
    const loaded = loadData();
    // Browser storage is only available after hydration.
    // eslint-disable-next-line react-hooks/set-state-in-effect
    setData(loaded);
    dataRef.current = loaded;
    setMois(moisActuel());
    setPrefsState(loadPrefs());

    const auth = getFirebaseAuth();
    if (!auth) {
      setReady(true);
      return;
    }

    const unsub = onAuthStateChanged(auth, (fbUser) => {
      void applyFirebaseUser(fbUser)
        .catch(() => {
          setCloudReady(false);
          toast("error", "Connexion Firebase établie, mais les données Firestore n’ont pas pu être chargées.");
        })
        .finally(() => setReady(true));
    });
    return () => unsub();
  }, [applyFirebaseUser, toast]);

  useEffect(() => {
    if (!cloudReady || !user) return;
    if (cloudTimer.current) window.clearTimeout(cloudTimer.current);
    cloudTimer.current = window.setTimeout(() => {
      const previous = cloudBaseline.current;
      if (!previous) return;
      const snapshot = data;
      cloudQueue.current = cloudQueue.current
        .then(async () => {
          await syncCloudData(cloudBaseline.current ?? previous, snapshot, user);
          cloudBaseline.current = snapshot;
        })
        .catch(() => toast("error", "La sauvegarde Firestore a échoué. Vérifiez les règles et votre connexion."));
    }, 250);
    return () => {
      if (cloudTimer.current) window.clearTimeout(cloudTimer.current);
    };
  }, [cloudReady, data, toast, user]);

  const login = useCallback(
    async (email: string, password: string) => {
      const normalizedEmail = email.trim().toLowerCase();
      if (!firebaseEnabled) {
        return "Firebase n’est pas configuré. Ajoutez .env.local, puis redémarrez le serveur.";
      }
      const auth = getFirebaseAuth();
      if (!auth) {
        return "Firebase n’est pas prêt. Rechargez la page.";
      }
      try {
        const credential = await signInWithEmailAndPassword(
          auth,
          normalizedEmail,
          password,
        );
        await applyFirebaseUser(credential.user);
        toast("success", succes.connexion);
        return null;
      } catch (error) {
        return messageFirebase(error);
      }
    },
    [applyFirebaseUser, toast],
  );

  const register = useCallback(
    () => "Les inscriptions sont gérées par le super administrateur.",
    [],
  );

  const createCompanyAccount = useCallback(
    async (nom: string, email: string, password: string, entrepriseId: string) => {
      if (user?.role !== "super_admin") return "Réservé au super administrateur.";
      if (data.users.some((x) => x.email.toLowerCase() === email.trim().toLowerCase())) {
        return erreurs.emailDejaPris;
      }
      if (!nom.trim() || !email.includes("@") || password.length < 6 || !entrepriseId) {
        return "Renseignez toutes les informations correctement.";
      }
      const secondary = getSecondaryAuth();
      if (!secondary) {
        return "Firebase n’est pas configuré. Impossible de créer le compte.";
      }
      try {
        const credential = await createUserWithEmailAndPassword(
          secondary,
          email.trim().toLowerCase(),
          password,
        );
        const account: User = {
          id: credential.user.uid,
          nom: nom.trim(),
          email: email.trim().toLowerCase(),
          role: "proprietaire",
          motDePasse: "",
          entreprisesAutorisees: [entrepriseId],
        };
        await writeUserProfile(account);
        await signOut(secondary);
        persist({ ...data, users: [...data.users, account] });
        toast("success", "Compte du chef d’entreprise créé.");
        return null;
      } catch (error) {
        try {
          await signOut(secondary);
        } catch {
          /* ignore */
        }
        return messageFirebase(error);
      }
    },
    [data, persist, toast, user],
  );

  const resetPassword = useCallback(
    async (email: string) => {
      const auth = getFirebaseAuth();
      if (!auth) {
        return "Firebase n’est pas configuré. Ajoutez .env.local, puis redémarrez le serveur.";
      }
      try {
        await sendPasswordResetEmail(auth, email.trim().toLowerCase());
        toast("success", "Un e-mail de réinitialisation a été envoyé si le compte existe.");
        return null;
      } catch (error) {
        return messageFirebase(error);
      }
    },
    [toast],
  );

  const logout = useCallback(async () => {
    localStorage.removeItem(SESSION_KEY);
    setUser(null);
    const auth = getFirebaseAuth();
    if (auth) {
      try {
        await signOut(auth);
      } catch {
        /* ignore */
      }
    }
    toast("info", succes.deconnexion);
  }, [toast]);

  const setPrefs = useCallback((p: Partial<Prefs>) => {
    setPrefsState((prev) => {
      const next = { ...prev, ...p };
      localStorage.setItem(PREFS_KEY, JSON.stringify(next));
      return next;
    });
    toast("success", succes.parametres);
  }, [toast]);

  const saveEntreprise = useCallback(
    (e: Omit<Entreprise, "id" | "creeLe"> & { id?: string }) => {
      if (e.id) {
        persist({
          ...data,
          entreprises: data.entreprises.map((x) =>
            x.id === e.id ? { ...x, ...e, id: e.id } : x,
          ),
        });
        toast("success", succes.entreprise);
        return e.id;
      }
      const id = uid("e");
      persist({
        ...data,
        entreprises: [
          ...data.entreprises,
          { ...e, id, creeLe: new Date().toISOString().slice(0, 10) },
        ],
      });
      toast("success", succes.entreprise);
      return id;
    },
    [data, persist, toast],
  );

  const archiveEntreprise = useCallback(
    (id: string, archivee: boolean) => {
      persist({
        ...data,
        entreprises: data.entreprises.map((x) =>
          x.id === id ? { ...x, archivee } : x,
        ),
      });
      toast("info", archivee ? succes.entrepriseArchivee : succes.entreprise);
    },
    [data, persist, toast],
  );

  const saveEmploye = useCallback(
    (e: Omit<Employe, "id"> & { id?: string }) => {
      if (e.id) {
        persist({
          ...data,
          employes: data.employes.map((x) => (x.id === e.id ? { ...x, ...e, id: e.id } : x)),
        });
        toast("success", succes.employe);
        return e.id;
      }
      const id = uid("p");
      persist({ ...data, employes: [...data.employes, { ...e, id }] });
      toast("success", succes.employe);
      return id;
    },
    [data, persist, toast],
  );

  const setEmployeActif = useCallback(
    (id: string, actif: boolean) => {
      persist({
        ...data,
        employes: data.employes.map((x) => (x.id === id ? { ...x, actif } : x)),
      });
      toast("info", actif ? succes.employeReactive : succes.employeDesactive);
    },
    [data, persist, toast],
  );

  const addPaiement = useCallback(
    (p: Omit<Paiement, "id" | "annule" | "historique" | "creePar">) => {
      const id = uid("pay");
      const paiement: Paiement = {
        ...p,
        id,
        creePar: user?.id ?? "inconnu",
        annule: false,
        historique: [
          {
            le: new Date().toISOString(),
            action: "création",
            detail: `${p.montant} FCFA`,
          },
        ],
      };
      const next = { ...data, paiements: [...data.paiements, paiement] };
      persist(next);
      const emp = next.employes.find((e) => e.id === p.employeId);
      let solde = false;
      if (emp) {
        const s = soldeEmploye(emp, p.moisConcerne, next.paiements, next.ajustements);
        solde = s.statut === "solde";
        toast("success", solde ? celebrationAleatoire() : succes.paiement);
      } else {
        toast("success", succes.paiement);
      }
      return { id, solde };
    },
    [data, persist, toast, user],
  );

  const updatePaiement = useCallback(
    (id: string, patch: Partial<Paiement>) => {
      persist({
        ...data,
        paiements: data.paiements.map((p) =>
          p.id === id
            ? {
                ...p,
                ...patch,
                historique: [
                  ...p.historique,
                  {
                    le: new Date().toISOString(),
                    action: "modification",
                    detail: "Paiement modifié",
                  },
                ],
              }
            : p,
        ),
      });
      toast("success", succes.paiementModifie);
    },
    [data, persist, toast],
  );

  const cancelPaiement = useCallback(
    (id: string) => {
      persist({
        ...data,
        paiements: data.paiements.map((p) =>
          p.id === id
            ? {
                ...p,
                annule: true,
                historique: [
                  ...p.historique,
                  {
                    le: new Date().toISOString(),
                    action: "annulation",
                    detail: "Paiement annulé",
                  },
                ],
              }
            : p,
        ),
      });
      toast("warning", succes.paiementAnnule);
    },
    [data, persist, toast],
  );

  const addAjustement = useCallback(
    (a: Omit<Ajustement, "id">) => {
      const id = uid("aj");
      persist({ ...data, ajustements: [...data.ajustements, { ...a, id }] });
      const label =
        a.type === "prime" ? "Prime" : a.type === "retenue" ? "Retenue" : "Avance";
      toast("success", succes.ajustement(label));
      return id;
    },
    [data, persist, toast],
  );

  const resetDemo = useCallback(() => {
    if (firebaseEnabled && user) {
      toast("warning", "La restauration de la démo est désactivée avec un compte Firebase pour protéger les données cloud.");
      return;
    }
    const seed = seedData();
    const nextUsers = user
      ? [
          ...seed.users.filter((u) => u.email.toLowerCase() !== user.email.toLowerCase()),
          user,
        ]
      : seed.users;
    persist({ ...seed, users: nextUsers });
    toast("info", "Données de démonstration restaurées.");
  }, [persist, toast, user]);

  const exportCsv = useCallback(
    (filename: string, rows: string[][]) => {
      const csv = rows
        .map((r) => r.map((c) => `"${String(c).replace(/"/g, '""')}"`).join(";"))
        .join("\n");
      const blob = new Blob(["\uFEFF" + csv], { type: "text/csv;charset=utf-8;" });
      const url = URL.createObjectURL(blob);
      const a = document.createElement("a");
      a.href = url;
      a.download = filename;
      a.click();
      URL.revokeObjectURL(url);
      toast("success", succes.export);
    },
    [toast],
  );

  const value = useMemo(
    () => ({
      ready,
      data,
      user,
      mois,
      setMois,
      prefs,
      toasts,
      toast,
      dismissToast,
      login,
      register,
      createCompanyAccount,
      resetPassword,
      logout,
      touch,
      setPrefs,
      saveEntreprise,
      archiveEntreprise,
      saveEmploye,
      setEmployeActif,
      addPaiement,
      updatePaiement,
      cancelPaiement,
      addAjustement,
      resetDemo,
      exportCsv,
    }),
    [
      ready,
      data,
      user,
      mois,
      prefs,
      toasts,
      toast,
      dismissToast,
      login,
      register,
      createCompanyAccount,
      resetPassword,
      logout,
      touch,
      setPrefs,
      saveEntreprise,
      archiveEntreprise,
      saveEmploye,
      setEmployeActif,
      addPaiement,
      updatePaiement,
      cancelPaiement,
      addAjustement,
      resetDemo,
      exportCsv,
    ],
  );

  return <AppContext.Provider value={value}>{children}</AppContext.Provider>;
}

export function useApp() {
  const ctx = useContext(AppContext);
  if (!ctx) throw new Error("useApp hors AppProvider");
  return ctx;
}

const PUBLIC_PATHS = ["/", "/connexion", "/inscription", "/mot-de-passe-oublie"];

export function AuthGate({ children }: { children: ReactNode }) {
  const { ready, user } = useApp();
  const pathname = usePathname();
  const router = useRouter();

  useEffect(() => {
    if (!ready) return;
    const isPublic = PUBLIC_PATHS.includes(pathname);
    if (!user && !isPublic) router.replace("/connexion");
    if (user && (pathname === "/connexion" || pathname === "/inscription")) {
      router.replace("/tableau-de-bord");
    }
  }, [ready, user, pathname, router]);

  return <>{children}</>;
}

export { DEMO_EMAIL };
