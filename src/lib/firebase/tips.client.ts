import {
  collection,
  doc,
  getDoc,
  limit,
  orderBy,
  query,
  startAfter,
  where,
  type DocumentSnapshot,
  type QueryDocumentSnapshot,
} from "firebase/firestore";
import type { Tip, TipCategory } from "@/types";
import { saveContent, type Author, type ContentDraft } from "./content.client";
import { db, fetchDocs } from "./db.client";
import { isDenied } from "./errors";

export { removeContent } from "./content.client";

const PAGE_SIZE = 20;

export interface TipDraft extends ContentDraft {
  category: TipCategory;
  title: string;
  content: string;
}
export type Cursor = QueryDocumentSnapshot;

function toTip(snapshot: DocumentSnapshot): Tip {
  const data = snapshot.data() ?? {};
  return {
    id: snapshot.id,
    ownerId: data["ownerId"],
    authorName: data["authorName"],
    visibility: data["visibility"],
    image: data["image"],
    category: data["category"],
    title: data["title"],
    content: data["content"],
  };
}

export async function listCommunityTips(category: TipCategory | undefined, after: Cursor | null) {
  const { docs } = await fetchDocs(
    query(
      collection(db, "tips"),
      where("visibility", "==", "public"),
      ...(category ? [where("category", "==", category)] : []),
      orderBy("createdAt", "desc"),
      ...(after ? [startAfter(after)] : []),
      limit(PAGE_SIZE),
    ),
  );
  return {
    tips: docs.map(toTip),
    next: docs.length === PAGE_SIZE ? (docs.at(-1) ?? null) : null,
  };
}

export async function listOwnTips(uid: string) {
  const { docs } = await fetchDocs(
    query(collection(db, "tips"), where("ownerId", "==", uid), orderBy("createdAt", "desc")),
  );
  return docs.map(toTip);
}

/** Null si lo borraron o su autor lo hizo privado. */
export async function getTip(id: string): Promise<Tip | null> {
  try {
    const snapshot = await getDoc(doc(db, "tips", id));
    return snapshot.exists() ? toTip(snapshot) : null;
  } catch (error) {
    if (isDenied(error)) return null;
    throw error;
  }
}

export function saveTip(author: Author, draft: TipDraft, previous: Tip | null) {
  return saveContent("tips", author, { ...draft }, previous);
}
