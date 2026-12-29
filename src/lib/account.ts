import { createClientOnlyFn } from "@tanstack/react-start";
import { limits } from "@/data/limits";

const authApi = createClientOnlyFn(() => import("@/lib/firebase/auth.client"));
const profileApi = createClientOnlyFn(() => import("@/lib/firebase/profile.client"));
const dbApi = createClientOnlyFn(() => import("@/lib/firebase/db.client"));

export const DEFAULT_ALIAS = "Anónimo";

/** No espera respuesta: con mala señal, el perfil se queda en el dispositivo y se manda después. */
async function saveProfile(uid: string, alias: string, isNew: boolean) {
  const { createProfile, ensureProfile } = await profileApi();
  const save = isNew ? createProfile : ensureProfile;
  save(uid, alias.slice(0, limits.alias)).catch((error: unknown) => console.error(error));
}

export async function signUp(alias: string, email: string, password: string) {
  const uid = await (await authApi()).signUpWithEmail(email, password);
  await saveProfile(uid, alias, true);
}

export async function signIn(email: string, password: string) {
  const uid = await (await authApi()).signInWithEmail(email, password);
  await saveProfile(uid, DEFAULT_ALIAS, false);
}

/** De Google solo se toma el nombre de pila: el apodo es público y se puede cambiar. */
export async function signInWithGoogle() {
  const { uid, name, isNew } = await (await authApi()).signInWithGoogle();
  await saveProfile(uid, name?.trim().split(/\s+/)[0] || DEFAULT_ALIAS, isNew);
}

export async function resetPassword(email: string) {
  await (await authApi()).resetPassword(email);
}

export async function renameUser(uid: string, alias: string) {
  await (await profileApi()).renameUser(uid, alias);
}

/**
 * Cierra la sesión y borra del dispositivo los datos de la cuenta. Si algo no alcanzó a subir
 * por falta de señal, lo conserva: se manda la próxima vez que esa persona entre.
 */
export async function signOut() {
  const db = await dbApi();
  const flushed = await db.flushWrites();
  await (await authApi()).endSession();
  if (flushed) await db.clearLocalData().catch((error: unknown) => console.warn(error));
  // Recargar deja la memoria limpia: nada de esta cuenta queda a la vista de la siguiente.
  window.location.assign("/cuenta");
}
