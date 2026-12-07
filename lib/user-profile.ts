import { doc, getDoc, setDoc } from "firebase/firestore";
import type { User as FirebaseUser } from "firebase/auth";
import { SUPER_ADMIN_NAME, isSuperAdminEmail } from "./constants";
import { getFirebaseFirestore } from "./firebase";
import type { Role, User } from "./types";

type ProfileDoc = {
  uid?: string;
  nom?: string;
  email?: string;
  role?: Role;
  entreprisesAutorisees?: string[];
};

export function mapToAppUser(
  fbUser: FirebaseUser,
  profile: ProfileDoc | null,
  localUsers: User[],
): User {
  const email = (fbUser.email ?? profile?.email ?? "").toLowerCase();
  const local = localUsers.find((u) => u.email.toLowerCase() === email);

  if (isSuperAdminEmail(email)) {
    return {
      id: fbUser.uid,
      nom: profile?.nom || local?.nom || SUPER_ADMIN_NAME,
      email,
      role: "super_admin",
      motDePasse: "",
      entreprisesAutorisees: [],
    };
  }

  return {
    id: fbUser.uid,
    nom: profile?.nom || local?.nom || fbUser.displayName || email,
    email,
    role:
      profile?.role === "gerant" ? "gerant" : "proprietaire",
    motDePasse: "",
    entreprisesAutorisees: profile?.entreprisesAutorisees ?? [],
  };
}

export async function readUserProfile(uid: string): Promise<ProfileDoc | null> {
  const db = getFirebaseFirestore();
  if (!db) return null;
  const snap = await getDoc(doc(db, "users", uid));
  return snap.exists() ? (snap.data() as ProfileDoc) : null;
}

export async function writeUserProfile(user: User): Promise<void> {
  const db = getFirebaseFirestore();
  if (!db) return;
  await setDoc(
    doc(db, "users", user.id),
    {
      uid: user.id,
      nom: user.nom,
      email: user.email,
      role: user.role,
      entreprisesAutorisees: user.entreprisesAutorisees,
      updatedAt: new Date().toISOString(),
    },
    { merge: true },
  );
}
