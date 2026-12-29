import { createFileRoute, Link } from "@tanstack/react-router";
import { plays } from "@/data/plays";
import { PlaysScreen } from "@/components/jugada/screens";
import { PlaySheet } from "@/components/jugada/play-sheet";
import { pageHead } from "@/data/metadata";
export const Route = createFileRoute("/jugadas/$id")({
  head: ({ params }) =>
    pageHead(
      `${plays.find((p) => p.id === params.id)?.name ?? "Jugada no encontrada"} | La Jugada`,
    ),
  component: Page,
});
function Page() {
  const { id } = Route.useParams();
  const play = plays.find((p) => p.id === id);
  return play ? (
    <>
      <PlaysScreen />
      <PlaySheet play={play} />
    </>
  ) : (
    <main className="empty-state">
      <h1>Esta jugada no está en el manual.</h1>
      <Link to="/jugadas">Volver a las jugadas</Link>
    </main>
  );
}
