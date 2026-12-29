import { createFileRoute, Link } from "@tanstack/react-router";
import { LoadError } from "@/components/jugada/states";
import { TipReader, TipsScreen } from "@/components/jugada/tips-screen";
import { pageHead } from "@/data/metadata";
import { useTip } from "@/hooks/use-tips";
export const Route = createFileRoute("/tips/$id")({
  head: () => pageHead("Tip de la comunidad | La Jugada"),
  component: Page,
});
function Page() {
  const { id } = Route.useParams();
  const search = Route.useSearch();
  const { data: tip, error, refetch } = useTip(id);
  if (tip === null)
    return (
      <main className="empty-state">
        <h1>Este tip ya no está disponible.</h1>
        <p>Su autor lo borró o lo hizo privado.</p>
        <Link to="/tips">Volver a los tips</Link>
      </main>
    );
  if (error && !tip)
    return (
      <main className="section-screen">
        <LoadError error={error} onRetry={() => void refetch()} />
      </main>
    );
  // Sin sesión, la pantalla de atrás ya pide entrar.
  return (
    <>
      <TipsScreen {...search} />
      {tip && <TipReader tip={tip} />}
    </>
  );
}
