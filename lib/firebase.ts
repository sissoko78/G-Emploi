import { getApps, initializeApp, type FirebaseApp } from "firebase/app";
import { getAuth, type Auth } from "firebase/auth";
import { getFirestore, type Firestore } from "firebase/firestore";

const firebaseConfig = {
  apiKey: process.env.NEXT_PUBLIC_FIREBASE_API_KEY,
  authDomain: process.env.NEXT_PUBLIC_FIREBASE_AUTH_DOMAIN,
  projectId: process.env.NEXT_PUBLIC_FIREBASE_PROJECT_ID,
  storageBucket: process.env.NEXT_PUBLIC_FIREBASE_STORAGE_BUCKET,
  messagingSenderId: process.env.NEXT_PUBLIC_FIREBASE_MESSAGING_SENDER_ID,
  appId: process.env.NEXT_PUBLIC_FIREBASE_APP_ID,
};

export const firebaseEnabled = Boolean(
  firebaseConfig.apiKey &&
    firebaseConfig.authDomain &&
    firebaseConfig.projectId &&
    firebaseConfig.appId,
);

const SECONDARY_APP = "account-create";

export function getFirebaseApp(): FirebaseApp | null {
  if (!firebaseEnabled || typeof window === "undefined") return null;
  const existing = getApps().find((app) => app.name === "[DEFAULT]");
  return existing ?? initializeApp(firebaseConfig);
}

export function getFirebaseAuth(): Auth | null {
  const app = getFirebaseApp();
  return app ? getAuth(app) : null;
}

export function getFirebaseFirestore(): Firestore | null {
  const app = getFirebaseApp();
  return app ? getFirestore(app) : null;
}

export function getSecondaryAuth(): Auth | null {
  if (!firebaseEnabled || typeof window === "undefined") return null;
  const existing = getApps().find((app) => app.name === SECONDARY_APP);
  const app = existing ?? initializeApp(firebaseConfig, SECONDARY_APP);
  return getAuth(app);
}

export function messageFirebase(error: unknown): string {
  const code = (error as { code?: string })?.code ?? "";
  switch (code) {
    case "auth/operation-not-allowed":
      return "Activez la connexion e-mail / mot de passe dans Firebase Authentication.";
    case "auth/invalid-credential":
    case "auth/wrong-password":
    case "auth/user-not-found":
    case "auth/invalid-email":
      return "E-mail ou mot de passe incorrect.";
    case "auth/email-already-in-use":
      return "Un compte existe déjà avec cet e-mail.";
    case "auth/weak-password":
      return "Le mot de passe doit contenir au moins 6 caractères.";
    case "auth/too-many-requests":
      return "Trop de tentatives. Attendez un moment, puis réessayez.";
    case "auth/network-request-failed":
      return "Pas de réseau. Vérifiez votre connexion, puis réessayez.";
    case "auth/invalid-api-key":
      return "La clé Firebase est invalide. Vérifiez .env.local et redémarrez le serveur.";
    case "permission-denied":
      return "Firestore a refusé l’écriture. Déployez les règles, puis réessayez.";
    default:
      return firebaseEnabled
        ? "Impossible de se connecter à Firebase pour le moment."
        : "Firebase n’est pas configuré. Créez un fichier .env.local, puis redémarrez le serveur.";
  }
}
