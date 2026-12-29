import {
  collection,
  deleteDoc,
  doc,
  serverTimestamp,
  setDoc,
  updateDoc,
  type DocumentData,
} from "firebase/firestore";
import type { StoredImage, UserContent, Visibility } from "@/types";
import { db, requireConnection } from "./db.client";

// Storage se descarga solo cuando de verdad hay una imagen que subir o borrar.
const images = () => import("./images.client");

export interface Author {
  uid: string;
  alias: string;
}
export interface ContentDraft {
  visibility: Visibility;
  /** Un archivo nuevo, la imagen que ya tenía o ninguna. */
  image: File | StoredImage | null;
}

/** Crea o actualiza una jugada o un tip junto con su imagen. Devuelve el id. */
export async function saveContent(
  kind: "plays" | "tips",
  author: Author,
  { image, ...fields }: ContentDraft & DocumentData,
  previous: UserContent | null,
  initial: DocumentData = {},
) {
  requireConnection();
  const target = previous ? doc(db, kind, previous.id) : doc(collection(db, kind));
  const stored =
    image instanceof File ? await (await images()).uploadImage(author.uid, image) : image;
  const content = {
    ...fields,
    authorName: author.alias,
    image: stored,
    updatedAt: serverTimestamp(),
  };
  try {
    if (previous) await updateDoc(target, content);
    else
      await setDoc(target, {
        ...content,
        ...initial,
        ownerId: author.uid,
        createdAt: serverTimestamp(),
      });
  } catch (error) {
    if (image instanceof File && stored) await (await images()).deleteImage(stored);
    throw error;
  }
  if (previous?.image && previous.image.path !== stored?.path)
    await (await images()).deleteImage(previous.image);
  return target.id;
}

export async function removeContent(kind: "plays" | "tips", content: UserContent) {
  requireConnection();
  await deleteDoc(doc(db, kind, content.id));
  if (content.image) await (await images()).deleteImage(content.image);
}
