import {
  createUserWithEmailAndPassword,
  getAdditionalUserInfo,
  getAuth,
  GoogleAuthProvider,
  onAuthStateChanged,
  sendPasswordResetEmail,
  signInWithEmailAndPassword,
  signInWithPopup,
  signOut,
} from "firebase/auth";
import { app } from "./app.client";

// getAuth guarda la sesión en el navegador: sigue abierta al recargar o al cerrar la pestaña.
const auth = getAuth(app);
auth.languageCode = "es";

export interface AuthUser {
  uid: string;
  email: string | null;
}

export function watchUser(onChange: (user: AuthUser | null) => void) {
  return onAuthStateChanged(auth, (user) => onChange(user && { uid: user.uid, email: user.email }));
}

export async function signInWithGoogle() {
  const provider = new GoogleAuthProvider();
  provider.setCustomParameters({ prompt: "select_account" });
  const credential = await signInWithPopup(auth, provider);
  const { uid, displayName } = credential.user;
  return { uid, name: displayName, isNew: getAdditionalUserInfo(credential)?.isNewUser ?? false };
}

export async function signInWithEmail(email: string, password: string) {
  const { user } = await signInWithEmailAndPassword(auth, email, password);
  return user.uid;
}

export async function signUpWithEmail(email: string, password: string) {
  const { user } = await createUserWithEmailAndPassword(auth, email, password);
  return user.uid;
}

export function resetPassword(email: string) {
  return sendPasswordResetEmail(auth, email);
}

export function endSession() {
  return signOut(auth);
}
