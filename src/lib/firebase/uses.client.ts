import {
  collection,
  deleteDoc,
  doc,
  onSnapshot,
  orderBy,
  query,
  serverTimestamp,
  setDoc,
  Timestamp,
  updateDoc,
  type QueryDocumentSnapshot,
} from "firebase/firestore";
import type { Entry, Outcome } from "@/types";
import { db } from "./db.client";

const uses = (uid: string) => collection(db, "users", uid, "uses");

function toEntry(snapshot: QueryDocumentSnapshot): Entry {
  const { playId, playName, level, outcome, usedAt } = snapshot.data();
  return { id: snapshot.id, playId, playName, level, outcome, usedAt: usedAt.toMillis() };
}

/** Avisa en cuanto cambia algo, también con lo que se registra sin conexión. */
export function watchUses(
  uid: string,
  onChange: (entries: Entry[]) => void,
  onError: (error: unknown) => void,
) {
  return onSnapshot(
    query(uses(uid), orderBy("usedAt")),
    (snapshot) => onChange(snapshot.docs.map(toEntry)),
    onError,
  );
}

export function saveUse(uid: string, { id, usedAt, ...use }: Entry) {
  return setDoc(doc(uses(uid), id), {
    ...use,
    usedAt: Timestamp.fromMillis(usedAt),
    updatedAt: serverTimestamp(),
  });
}

export function resolveUse(uid: string, id: string, outcome: Outcome) {
  return updateDoc(doc(uses(uid), id), { outcome, updatedAt: serverTimestamp() });
}

export function removeUse(uid: string, id: string) {
  return deleteDoc(doc(uses(uid), id));
}
