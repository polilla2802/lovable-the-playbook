import {
  collection,
  doc,
  getDoc,
  getDocs,
  onSnapshot,
  query,
  serverTimestamp,
  setDoc,
  updateDoc,
  where,
  writeBatch,
} from "firebase/firestore";
import { db, requireConnection } from "./db.client";

const BATCH_SIZE = 400;

export function watchAlias(uid: string, onChange: (alias: string | null) => void) {
  return onSnapshot(
    doc(db, "users", uid),
    (snapshot) => onChange((snapshot.get("alias") as string | undefined) ?? null),
    (error) => console.error(error),
  );
}

export function createProfile(uid: string, alias: string) {
  return setDoc(doc(db, "users", uid), {
    alias,
    createdAt: serverTimestamp(),
    updatedAt: serverTimestamp(),
  });
}

/** Para cuentas que ya existían: crea el perfil solo si falta. */
export async function ensureProfile(uid: string, alias: string) {
  if (!(await getDoc(doc(db, "users", uid))).exists()) await createProfile(uid, alias);
}

/** Cambia el apodo en el perfil y en todo lo que ya publicó, para que el anterior no quede a la vista. */
export async function renameUser(uid: string, alias: string) {
  requireConnection();
  const owned = await Promise.all(
    ["plays", "tips"].map((name) =>
      getDocs(query(collection(db, name), where("ownerId", "==", uid))),
    ),
  );
  const documents = owned.flatMap((snapshot) => snapshot.docs);
  for (let start = 0; start < documents.length; start += BATCH_SIZE) {
    const batch = writeBatch(db);
    for (const document of documents.slice(start, start + BATCH_SIZE))
      batch.update(document.ref, { authorName: alias, updatedAt: serverTimestamp() });
    await batch.commit();
  }
  // Por si el perfil no se alcanzó a crear al entrar la primera vez.
  await ensureProfile(uid, alias);
  await updateDoc(doc(db, "users", uid), { alias, updatedAt: serverTimestamp() });
}
