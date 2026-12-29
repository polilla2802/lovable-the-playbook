import { createClientOnlyFn } from "@tanstack/react-start";
import { createContext, useContext, useEffect, useMemo, useState, type ReactNode } from "react";
import { accountsEnabled } from "@/lib/firebase/config";
import type { AuthUser } from "@/lib/firebase/auth.client";
import { lazySubscription } from "@/lib/lazy-subscription";

const authApi = createClientOnlyFn(() => import("@/lib/firebase/auth.client"));
const profileApi = createClientOnlyFn(() => import("@/lib/firebase/profile.client"));

export type Session =
  /** Firebase no está configurado: la app funciona como demostración. */
  | { status: "off" }
  | { status: "loading" }
  | { status: "signedOut" }
  /** `alias` es null mientras se lee el perfil. */
  | { status: "signedIn"; uid: string; email: string | null; alias: string | null };

const Context = createContext<Session | null>(null);

export function SessionProvider({ children }: { children: ReactNode }) {
  // undefined: todavía no se sabe si hay sesión.
  const [user, setUser] = useState<AuthUser | null | undefined>(undefined);
  const [alias, setAlias] = useState<string | null>(null);

  useEffect(() => {
    if (!accountsEnabled) return;
    return lazySubscription(
      async () => (await authApi()).watchUser(setUser),
      () => setUser(null),
    );
  }, []);

  const uid = user?.uid;
  useEffect(() => {
    if (!uid) return;
    const stop = lazySubscription(
      async () => (await profileApi()).watchAlias(uid, setAlias),
      (error) => console.error(error),
    );
    return () => {
      stop();
      setAlias(null);
    };
  }, [uid]);

  const session = useMemo<Session>(() => {
    if (!accountsEnabled) return { status: "off" };
    if (user === undefined) return { status: "loading" };
    if (user === null) return { status: "signedOut" };
    return { status: "signedIn", ...user, alias };
  }, [user, alias]);

  return <Context.Provider value={session}>{children}</Context.Provider>;
}

export function useSession() {
  const session = useContext(Context);
  if (!session) throw new Error("SessionProvider requerido");
  return session;
}

/** El id de quien tiene la sesión abierta, o null. */
export function useUid() {
  const session = useSession();
  return session.status === "signedIn" ? session.uid : null;
}
