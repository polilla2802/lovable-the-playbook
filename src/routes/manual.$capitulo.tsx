import { createFileRoute, Link } from "@tanstack/react-router";
import { chapters } from "@/data/tips";
import { ManualScreen } from "@/components/jugada/screens";
import { ChapterReader } from "@/components/jugada/chapter-reader";
import { pageHead } from "@/data/metadata";
export const Route = createFileRoute("/manual/$capitulo")({
  head: ({ params }) =>
    pageHead(
      `${chapters.find((c) => c.id === params.capitulo)?.title ?? "Capítulo no encontrado"} | La Jugada`,
    ),
  component: Page,
});
function Page() {
  const { capitulo } = Route.useParams();
  const chapter = chapters.find((c) => c.id === capitulo);
  return chapter ? (
    <>
      <ManualScreen />
      <ChapterReader chapter={chapter} />
    </>
  ) : (
    <main className="empty-state">
      <h1>Este capítulo no está en el manual.</h1>
      <Link to="/manual">Volver al manual</Link>
    </main>
  );
}
