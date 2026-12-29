import { createFileRoute, Link } from "@tanstack/react-router";
import { PlayForm } from "@/components/jugada/play-form";
import { PageHeading } from "@/components/jugada/screens";
import { LoadError, SignInGate, Waiting } from "@/components/jugada/states";
import { pageHead } from "@/data/metadata";
import { useUid } from "@/hooks/use-session";
import { useUserPlay } from "@/hooks/use-user-plays";
export const Route = createFileRoute("/jugadas/$id_/editar")({
  head: () => pageHead("Editar jugada | La Jugada"),
  component: Page,
});
function Page() {
  const uid = useUid();
  return (
    <main className="section-screen">
      <PageHeading
        label="SEGUNDA TOMA"
        title="Editar jugada"
        subtitle="Hasta las leyendas corrigen el guion."
      />
      {uid ? <Editor uid={uid} /> : <SignInGate>Entra para editar tus jugadas.</SignInGate>}
    </main>
  );
}
function Editor({ uid }: { uid: string }) {
  const { data: play, error, refetch } = useUserPlay(Route.useParams().id);
  if (play?.ownerId === uid) return <PlayForm play={play} />;
  if (error) return <LoadError error={error} onRetry={() => void refetch()} />;
  if (play === undefined) return <Waiting />;
  return (
    <div className="empty-state">
      <p>Solo quien la escribió puede editarla.</p>
      <Link to="/jugadas">Volver a las jugadas</Link>
    </div>
  );
}
