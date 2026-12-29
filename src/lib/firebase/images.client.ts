import { deleteObject, getDownloadURL, getStorage, ref, uploadBytes } from "firebase/storage";
import { toJpeg } from "@/lib/image";
import type { StoredImage } from "@/types";
import { app } from "./app.client";

const storage = getStorage(app);

export async function uploadImage(uid: string, file: File): Promise<StoredImage> {
  const path = `users/${uid}/images/${crypto.randomUUID()}.jpg`;
  const target = ref(storage, path);
  await uploadBytes(target, await toJpeg(file), {
    contentType: "image/jpeg",
    cacheControl: "private, max-age=31536000, immutable",
  });
  return { path, url: await getDownloadURL(target) };
}

/** Es limpieza: si falla, sobra un archivo, pero lo que la persona guardó está bien. */
export async function deleteImage(image: StoredImage) {
  try {
    await deleteObject(ref(storage, image.path));
  } catch (error) {
    console.warn("No se pudo borrar una imagen que ya no se usa.", error);
  }
}
