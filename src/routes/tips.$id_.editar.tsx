import { createFileRoute, Link } from "@tanstack/react-router";
import { PageHeading } from "@/components/jugada/screens";
import { LoadError, SignInGate, Waiting } from "@/components/jugada/states";
import { TipForm } from "@/components/jugada/tip-form";
import { pageHead } from "@/data/metadata";
import { useUid } from "@/hooks/use-session";
import { useTip } from "@/hooks/use-tips";
export const Route = createFileRoute("/tips/$id_/editar")({
  head: () => pageHead("Editar tip | La Jugada"),
  component: Page,
});
function Page() {
  const uid = useUid();
  return (
    <main className="section-screen">
      <PageHeading
        label="SEGUNDA TOMA"
        title="Editar tip"
        subtitle="La experiencia también se corrige."
      />
      {uid ? <Editor uid={uid} /> : <SignInGate>Entra para editar tus tips.</SignInGate>}
    </main>
  );
}
function Editor({ uid }: { uid: string }) {
  const { data: tip, error, refetch } = useTip(Route.useParams().id);
  if (tip?.ownerId === uid) return <TipForm tip={tip} />;
  if (error) return <LoadError error={error} onRetry={() => void refetch()} />;
  if (tip === undefined) return <Waiting />;
  return (
    <div className="empty-state">
      <p>Solo quien lo escribió puede editarlo.</p>
      <Link to="/tips">Volver a los tips</Link>
    </div>
  );
}
