import { createFileRoute, Link } from "@tanstack/react-router";
import { plays } from "@/data/plays";
import { PlaysScreen } from "@/components/jugada/screens";
import { PlaySheet } from "@/components/jugada/play-sheet";
import { LoadError, SignInGate } from "@/components/jugada/states";
import { pageHead } from "@/data/metadata";
import { useSession } from "@/hooks/use-session";
import { useUserPlay } from "@/hooks/use-user-plays";
import { isUserContentId } from "@/lib/user-content-id";
export const Route = createFileRoute("/jugadas/$id")({
  head: ({ params }) => {
    const official = plays.find((p) => p.id === params.id);
    const title = isUserContentId(params.id) ? "Jugada de la comunidad" : "Jugada no encontrada";
    return pageHead(`${official?.name ?? title} | La Jugada`);
  },
  component: Page,
});
function Page() {
  const { id } = Route.useParams();
  const search = Route.useSearch();
  const play = plays.find((p) => p.id === id);
  if (play)
    return (
      <>
        <PlaysScreen {...search} />
        <PlaySheet play={play} />
      </>
    );
  return isUserContentId(id) ? <UserPlayPage id={id} /> : <NotFound />;
}
function NotFound() {
  return (
    <main className="empty-state">
      <h1>Esta jugada no está en el manual.</h1>
      <Link to="/jugadas">Volver a las jugadas</Link>
    </main>
  );
}
function UserPlayPage({ id }: { id: string }) {
  const search = Route.useSearch();
  const session = useSession();
  const { data: play, error, refetch } = useUserPlay(id);
  if (session.status === "off") return <NotFound />;
  if (session.status === "signedOut")
    return (
      <main className="section-screen">
        <SignInGate>Esta jugada la escribió alguien de la comunidad. Entra para verla.</SignInGate>
      </main>
    );
  if (play === null)
    return (
      <main className="empty-state">
        <h1>Esta jugada ya no está disponible.</h1>
        <p>Su autor la borró o la hizo privada.</p>
        <Link to="/jugadas">Volver a las jugadas</Link>
      </main>
    );
  if (error && !play)
    return (
      <main className="section-screen">
        <LoadError error={error} onRetry={() => void refetch()} />
      </main>
    );
  return (
    <>
      <PlaysScreen {...search} />
      {play && <PlaySheet play={play} />}
    </>
  );
}
