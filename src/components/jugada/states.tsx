import { useEffect, type ReactNode } from "react";
import { Link, useRouterState } from "@tanstack/react-router";
import { ArrowRight, CloudOff, KeyRound } from "lucide-react";
import { useSession } from "@/hooks/use-session";
import { errorMessage } from "@/lib/firebase/errors";

export function Waiting() {
  return (
    <p className="quiet-empty waiting" role="status">
      Un momento…
    </p>
  );
}

export function LoadError({ error, onRetry }: { error: unknown; onRetry: () => void }) {
  // El detalle ayuda a configurar Firebase: por ejemplo, el enlace para crear un índice que falta.
  useEffect(() => console.error(error), [error]);
  return (
    <div className="empty-state" role="alert">
      <CloudOff />
      <p>{errorMessage(error)}</p>
      <button className="secondary-button" onClick={onRetry}>
        Intentar de nuevo
      </button>
    </div>
  );
}

/** Lleva a la cuenta y, al entrar, regresa a la pantalla donde estaba la persona. */
export function SignInLink({ className, children }: { className: string; children: ReactNode }) {
  const href = useRouterState({ select: (state) => state.location.href });
  return (
    <Link to="/cuenta" search={{ volver: href }} className={className}>
      {children}
    </Link>
  );
}

/** Lo que se ve en lugar de algo que necesita cuenta. */
export function SignInGate({ children }: { children: string }) {
  const session = useSession();
  if (session.status === "loading") return <Waiting />;
  return (
    <div className="empty-state">
      <KeyRound />
      <p>{children}</p>
      <SignInLink className="primary-button">
        ENTRAR A MI CUENTA <ArrowRight size={22} />
      </SignInLink>
    </div>
  );
}
