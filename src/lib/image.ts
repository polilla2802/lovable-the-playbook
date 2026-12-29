import { AppError } from "@/lib/firebase/errors";

const MAX_SIDE = 1280;

/**
 * Reduce la imagen y la vuelve JPEG. De paso le quita los datos ocultos de la foto, como el
 * lugar donde se tomó.
 */
export async function toJpeg(file: Blob): Promise<Blob> {
  const bitmap = await createImageBitmap(file, { imageOrientation: "from-image" }).catch(() => {
    throw new AppError("image/unreadable");
  });
  const scale = Math.min(1, MAX_SIDE / Math.max(bitmap.width, bitmap.height));
  const canvas = document.createElement("canvas");
  canvas.width = Math.round(bitmap.width * scale);
  canvas.height = Math.round(bitmap.height * scale);
  const context = canvas.getContext("2d");
  if (!context) throw new AppError("image/unreadable");
  // JPEG no tiene transparencia: sin este fondo, la de un PNG saldría negra.
  context.fillStyle = "white";
  context.fillRect(0, 0, canvas.width, canvas.height);
  context.drawImage(bitmap, 0, 0, canvas.width, canvas.height);
  bitmap.close();
  const jpeg = await new Promise<Blob | null>((resolve) =>
    canvas.toBlob(resolve, "image/jpeg", 0.82),
  );
  if (!jpeg) throw new AppError("image/unreadable");
  return jpeg;
}
