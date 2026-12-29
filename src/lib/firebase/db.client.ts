import {
  clearIndexedDbPersistence,
  getDocs,
  initializeFirestore,
  persistentLocalCache,
  persistentMultipleTabManager,
  terminate,
  waitForPendingWrites,
  type Query,
} from "firebase/firestore";
import { app } from "./app.client";
import { AppError } from "./errors";

// Con la caché en disco, lo que se registra sin señal no se pierde: se manda cuando vuelve.
export const db = initializeFirestore(app, {
  localCache: persistentLocalCache({ tabManager: persistentMultipleTabManager() }),
});

/** Sin conexión, Firestore responde "vacío" desde su caché. Eso no es lo mismo que no tener nada. */
export async function fetchDocs(query: Query) {
  const snapshot = await getDocs(query);
  if (snapshot.empty && snapshot.metadata.fromCache) throw new AppError("unavailable");
  return snapshot;
}

/** Sin señal, guardar se queda esperando sin avisar. Mejor decirlo desde el principio. */
export function requireConnection() {
  if (!navigator.onLine) throw new AppError("unavailable");
}

/** Espera a que suba lo pendiente. Devuelve false si no hay señal para hacerlo. */
export function flushWrites() {
  return Promise.race([
    waitForPendingWrites(db).then(() => true),
    new Promise<boolean>((resolve) => setTimeout(() => resolve(false), 3000)),
  ]);
}

/** Borra del dispositivo los datos de la cuenta. Después hay que recargar la página. */
export async function clearLocalData() {
  await terminate(db);
  await clearIndexedDbPersistence(db);
}
