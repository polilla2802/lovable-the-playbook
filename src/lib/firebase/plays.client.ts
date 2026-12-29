import {
  collection,
  deleteDoc,
  doc,
  getDoc,
  limit,
  orderBy,
  query,
  runTransaction,
  serverTimestamp,
  setDoc,
  startAfter,
  where,
  type DocumentSnapshot,
  type QueryDocumentSnapshot,
} from "firebase/firestore";
import { boardFor } from "@/data/boards";
import type { PlayFilters } from "@/data/play-search";
import { placesFor } from "@/data/places";
import { applyRating, noRating } from "@/lib/rating";
import type { Level, Place, PlayType, Rating, UserPlay } from "@/types";
import { saveContent, type Author, type ContentDraft } from "./content.client";
import { db, fetchDocs, requireConnection } from "./db.client";
import { isDenied } from "./errors";

export { removeContent } from "./content.client";

const PAGE_SIZE = 20;

export interface PlayDraft extends ContentDraft {
  type: PlayType;
  name: string;
  level: Level;
  places: Place[];
  line: string;
  steps: string[];
  closing: string;
  exit: string;
}
export type Cursor = QueryDocumentSnapshot;

function toPlay(snapshot: DocumentSnapshot): UserPlay {
  const data = snapshot.data() ?? {};
  const { type, places, steps } = data as { type: PlayType; places: Place[]; steps?: string[] };
  return {
    id: snapshot.id,
    ownerId: data["ownerId"],
    authorName: data["authorName"],
    visibility: data["visibility"],
    image: data["image"],
    name: data["name"],
    level: data["level"],
    type,
    places,
    line: data["line"],
    ...(steps?.length && { steps }),
    closing: data["closing"],
    exit: data["exit"],
    rating: { sum: data["ratingSum"], count: data["ratingCount"] },
    stats: { uses: 0, successes: 0, failures: 0, pending: 0 },
    board: boardFor({ id: snapshot.id, type, places }),
  };
}

export async function listCommunityPlays(
  { level, type, lugar }: PlayFilters,
  after: Cursor | null,
) {
  const { docs } = await fetchDocs(
    query(
      collection(db, "plays"),
      where("visibility", "==", "public"),
      ...(type ? [where("type", "==", type)] : []),
      ...(level ? [where("level", "==", level)] : []),
      ...(lugar ? [where("places", "array-contains-any", placesFor(lugar))] : []),
      orderBy("createdAt", "desc"),
      ...(after ? [startAfter(after)] : []),
      limit(PAGE_SIZE),
    ),
  );
  return {
    plays: docs.map(toPlay),
    next: docs.length === PAGE_SIZE ? (docs.at(-1) ?? null) : null,
  };
}

export async function listOwnPlays(uid: string) {
  const { docs } = await fetchDocs(
    query(collection(db, "plays"), where("ownerId", "==", uid), orderBy("createdAt", "desc")),
  );
  return docs.map(toPlay);
}

/** Null si la borraron o su autor la hizo privada: las reglas no distinguen una de otra. */
export async function getPlay(id: string): Promise<UserPlay | null> {
  try {
    const snapshot = await getDoc(doc(db, "plays", id));
    return snapshot.exists() ? toPlay(snapshot) : null;
  } catch (error) {
    if (isDenied(error)) return null;
    throw error;
  }
}

export function savePlay(author: Author, draft: PlayDraft, previous: UserPlay | null) {
  return saveContent("plays", author, { ...draft }, previous, { ratingSum: 0, ratingCount: 0 });
}

const savedPlays = (uid: string) => collection(db, "users", uid, "saved");

export async function listSavedIds(uid: string) {
  const { docs } = await fetchDocs(query(savedPlays(uid), orderBy("savedAt", "desc")));
  return docs.map((snapshot) => snapshot.id);
}

export async function setSaved(uid: string, playId: string, saved: boolean) {
  requireConnection();
  const target = doc(savedPlays(uid), playId);
  await (saved ? setDoc(target, { savedAt: serverTimestamp() }) : deleteDoc(target));
}

/** Dónde vive la calificación: en la jugada misma o, si es del manual, en officialPlays. */
function ratedDoc(playId: string, official: boolean) {
  return doc(db, official ? "officialPlays" : "plays", playId);
}

export async function listOfficialRatings() {
  const { docs } = await fetchDocs(collection(db, "officialPlays"));
  return Object.fromEntries(
    docs.map((snapshot): [string, Rating] => [
      snapshot.id,
      { sum: snapshot.get("ratingSum"), count: snapshot.get("ratingCount") },
    ]),
  );
}

export async function getMyVote(uid: string, playId: string, official: boolean) {
  const vote = await getDoc(doc(ratedDoc(playId, official), "ratings", uid));
  return vote.exists() ? (vote.get("value") as number) : null;
}

/** Guarda el voto y actualiza el total juntos, para que siempre cuadren. */
export function ratePlay(uid: string, playId: string, official: boolean, value: number) {
  const target = ratedDoc(playId, official);
  const vote = doc(target, "ratings", uid);
  return runTransaction(db, async (transaction) => {
    const rated = await transaction.get(target);
    const mine = await transaction.get(vote);
    const before = rated.exists()
      ? { sum: rated.get("ratingSum"), count: rated.get("ratingCount") }
      : noRating;
    const rating = applyRating(before, mine.exists() ? mine.get("value") : null, value);
    const totals = { ratingSum: rating.sum, ratingCount: rating.count };
    if (rated.exists()) transaction.update(target, totals);
    else transaction.set(target, totals);
    transaction.set(vote, { value, updatedAt: serverTimestamp() });
  });
}
