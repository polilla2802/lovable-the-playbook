import type { FirebaseOptions } from "firebase/app";

const settings = {
  apiKey: import.meta.env.VITE_FIREBASE_API_KEY,
  authDomain: import.meta.env.VITE_FIREBASE_AUTH_DOMAIN,
  projectId: import.meta.env.VITE_FIREBASE_PROJECT_ID,
  storageBucket: import.meta.env.VITE_FIREBASE_STORAGE_BUCKET,
  messagingSenderId: import.meta.env.VITE_FIREBASE_MESSAGING_SENDER_ID,
  appId: import.meta.env.VITE_FIREBASE_APP_ID,
};

/** Devuelve la configuración solo si está completa: a medias, Firebase falla con errores confusos. */
export function completeConfig(values: Record<string, string | undefined>): FirebaseOptions | null {
  const missing = Object.keys(values).filter((key) => !values[key]);
  if (!missing.length) return values;
  if (missing.length < Object.keys(values).length)
    console.warn(`Firebase sin conectar. Falta en el archivo .env: ${missing.join(", ")}.`);
  return null;
}

/**
 * Datos públicos que identifican al proyecto de Firebase; lo que protege la información son
 * firestore.rules y storage.rules. Si faltan, la app queda en modo demostración: sin cuentas y
 * con los números de ejemplo.
 */
export const firebaseConfig = completeConfig(settings);
export const accountsEnabled = firebaseConfig !== null;
