import { Link, useRouterState } from "@tanstack/react-router";
import { House, BookOpen, Trophy, Layers, ArrowUpRight, UserRound } from "lucide-react";
import { useEffect, useState, type ReactNode } from "react";
import { useSession } from "@/hooks/use-session";
import { plays } from "@/data/plays";
import { LeatherSurface } from "./visuals";
export function BottomNav() {
  const path = useRouterState({ select: (s) => s.location.pathname });
  return (
    <nav className="bottom-nav" aria-label="Navegación principal">
      {[
        { to: "/", label: "Inicio", Icon: House },
        { to: "/jugadas", label: "Jugadas", Icon: Layers },
        { to: "/manual", label: "Manual", Icon: BookOpen },
        { to: "/marcador", label: "Marcador", Icon: Trophy },
      ].map(({ to, label, Icon }) => (
        <Link
          key={to}
          to={to}
          className={
            path === to ||
            (to !== "/" && path.startsWith(to)) ||
            (to === "/manual" && path.startsWith("/tips"))
              ? "active"
              : ""
          }
          aria-current={path === to ? "page" : undefined}
        >
          <Icon size={24} strokeWidth={1.5} />
          <span>{label}</span>
        </Link>
      ))}
    </nav>
  );
}
function AccountLink() {
  const session = useSession();
  if (session.status === "off")
    return (
      <span>
        EDICIÓN DE BOLSILLO <ArrowUpRight size={15} />
      </span>
    );
  const label =
    session.status === "signedOut"
      ? "ENTRAR"
      : (session.status === "signedIn" && session.alias) || "TU CUENTA";
  return (
    <Link to="/cuenta" className="account-link" aria-label={`Tu cuenta: ${label}`}>
      <span>{label}</span>
      <UserRound size={20} strokeWidth={1.5} />
    </Link>
  );
}
export function AppShell({ children }: { children: ReactNode }) {
  const [ready, setReady] = useState(false);
  useEffect(() => setReady(true), []);
  return (
    <LeatherSurface>
      <div className="desktop-marginal left-marginal" aria-hidden="true">
        <span>UN POCO DE VALOR.</span>
        <i>
          Un buen
          <br />
          principio.
        </i>
        <div className="margin-line" />
        <small>
          MANUAL DE BOLSILLO
          <br />
          PARA SALIR DEL GUION
        </small>
      </div>
      <div className="app-column" data-testid={ready ? "app-ready" : "app-loading"}>
        <header className="utility-header">
          <Link to="/" aria-label="La Jugada, ir a Inicio">
            <span className="brand-diamond">J</span>
            <span>LA JUGADA</span>
          </Link>
          <AccountLink />
        </header>
        {children}
        <BottomNav />
      </div>
      <div className="desktop-marginal right-marginal" aria-hidden="true">
        <span>LA ESTRATEGIA ES SIMPLE.</span>
        <i>
          Menos pensar.
          <br />
          Más saludar.
        </i>
        <div className="margin-line" />
        <small>
          {plays.length} JUGADAS · 4 NIVELES
          <br />
          CERO GARANTÍAS
        </small>
      </div>
    </LeatherSurface>
  );
}
