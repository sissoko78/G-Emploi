import {
  collection,
  deleteDoc,
  doc,
  getDoc,
  getDocs,
  query,
  setDoc,
  where,
  writeBatch,
  type DocumentData,
  type Firestore,
} from "firebase/firestore";
import { SUPER_ADMIN_EMAIL } from "./constants";
import { getFirebaseFirestore } from "./firebase";
import type { Ajustement, AppData, Employe, Entreprise, Paiement, User } from "./types";

const collections = [
  { key: "employes", name: "employees" },
  { key: "paiements", name: "payments" },
  { key: "ajustements", name: "adjustments" },
] as const;

function isAdmin(user: User) {
  return user.email.toLowerCase() === SUPER_ADMIN_EMAIL.toLowerCase();
}

function asUser(id: string, data: DocumentData): User {
  return {
    id,
    nom: typeof data.nom === "string" ? data.nom : "",
    email: typeof data.email === "string" ? data.email : "",
    role:
      typeof data.email === "string" && data.email.toLowerCase() === SUPER_ADMIN_EMAIL.toLowerCase()
        ? "super_admin"
        : data.role === "gerant"
          ? "gerant"
          : "proprietaire",
    motDePasse: "",
    entreprisesAutorisees: Array.isArray(data.entreprisesAutorisees)
      ? data.entreprisesAutorisees.filter((value: unknown): value is string => typeof value === "string")
      : [],
  };
}

async function readCollection<T>(db: Firestore, companyId: string, name: string): Promise<T[]> {
  const snapshot = await getDocs(collection(db, "companies", companyId, name));
  return snapshot.docs.map((item) => item.data() as T);
}

export async function loadCloudData(user: User): Promise<AppData> {
  const db = getFirebaseFirestore();
  if (!db) throw new Error("Firebase Firestore n’est pas initialisé.");

  const profilesPromise = isAdmin(user)
    ? getDocs(collection(db, "users"))
    : getDoc(doc(db, "users", user.id)).then((snapshot) => ({ docs: snapshot.exists() ? [snapshot] : [] }));
  let companySnapshots;
  if (isAdmin(user)) {
    companySnapshots = (await getDocs(collection(db, "companies"))).docs;
  } else {
    const [owned, assigned] = await Promise.all([
      getDocs(query(collection(db, "companies"), where("ownerUid", "==", user.id))),
      Promise.all(user.entreprisesAutorisees.map((id) => getDoc(doc(db, "companies", id)))),
    ]);
    companySnapshots = [...owned.docs, ...assigned.filter((snapshot) => snapshot.exists())];
  }
  const uniqueCompanySnapshots = [...new Map(companySnapshots.map((snapshot) => [snapshot.id, snapshot])).values()];
  const profiles = await profilesPromise;

  const companyData = await Promise.all(
    uniqueCompanySnapshots.filter((snapshot) => snapshot.exists()).map(async (snapshot) => {
      const companyId = snapshot.id;
      const root = snapshot.data();
      const [employes, paiements, ajustements] = await Promise.all([
        readCollection<Employe>(db, companyId, "employees"),
        readCollection<Paiement>(db, companyId, "payments"),
        readCollection<Ajustement>(db, companyId, "adjustments"),
      ]);
      return {
        entreprise: {
          ...(root.entreprise as Entreprise),
          ownerUid: typeof root.ownerUid === "string" ? root.ownerUid : undefined,
        },
        employes,
        paiements,
        ajustements,
      };
    }),
  );

  const users = profiles.docs.map((profile) => asUser(profile.id, profile.data()));
  if (!users.some((profile) => profile.id === user.id)) users.push(user);

  return {
    users,
    entreprises: companyData.flatMap((item) => item.entreprise ? [item.entreprise] : []),
    employes: companyData.flatMap((item) => item.employes),
    paiements: companyData.flatMap((item) => item.paiements),
    ajustements: companyData.flatMap((item) => item.ajustements),
  };
}

async function syncRecords<T extends { id: string }>(
  db: Firestore,
  companyId: string,
  name: string,
  before: T[],
  after: T[],
) {
  const beforeById = new Map(before.map((item) => [item.id, item]));
  const afterById = new Map(after.map((item) => [item.id, item]));
  const updates = [...afterById]
    .filter(([id, item]) => JSON.stringify(beforeById.get(id)) !== JSON.stringify(item))
    .map(([id, item]) => ({ id, item }));
  const deletes = [...beforeById.keys()].filter((id) => !afterById.has(id));

  const operations = [
    ...updates.map(({ id, item }) => ({ kind: "set" as const, id, item })),
    ...deletes.map((id) => ({ kind: "delete" as const, id })),
  ];
  for (let offset = 0; offset < operations.length; offset += 450) {
    const batch = writeBatch(db);
    for (const operation of operations.slice(offset, offset + 450)) {
      const reference = doc(db, "companies", companyId, name, operation.id);
      if (operation.kind === "set") batch.set(reference, operation.item);
      else batch.delete(reference);
    }
    await batch.commit();
  }
}

export async function syncCloudData(before: AppData, after: AppData, user: User) {
  const db = getFirebaseFirestore();
  if (!db) throw new Error("Firebase Firestore n’est pas initialisé.");

  const companyIds = new Set([...before.entreprises, ...after.entreprises].map((item) => item.id));

  for (const companyId of companyIds) {
    const oldCompany = before.entreprises.find((item) => item.id === companyId);
    const newCompany = after.entreprises.find((item) => item.id === companyId);
    const companyRef = doc(db, "companies", companyId);
    if (newCompany && JSON.stringify(oldCompany) !== JSON.stringify(newCompany)) {
      await setDoc(companyRef, {
        entreprise: newCompany,
        ownerUid: newCompany.ownerUid ?? user.id,
      });
    } else if (!newCompany && oldCompany && isAdmin(user)) {
      await deleteDoc(companyRef);
    }

    for (const { key, name } of collections) {
      const oldRecords = before[key].filter((item) => item.entrepriseId === companyId);
      const newRecords = after[key].filter((item) => item.entrepriseId === companyId);
      await syncRecords(db, companyId, name, oldRecords, newRecords);
    }
  }
}

