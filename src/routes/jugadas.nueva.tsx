import { createFileRoute } from "@tanstack/react-router";
import { PlayForm } from "@/components/jugada/play-form";
import { PageHeading } from "@/components/jugada/screens";
import { SignInGate } from "@/components/jugada/states";
import { pageHead } from "@/data/metadata";
import { useUid } from "@/hooks/use-session";
export const Route = createFileRoute("/jugadas/nueva")({
  head: () => pageHead("Nueva jugada | La Jugada"),
  component: Page,
});
function Page() {
  const uid = useUid();
  return (
    <main className="section-screen">
      <PageHeading
        label="SE TE OCURRIÓ EN LA REGADERA"
        title="Nueva jugada"
        subtitle="Escríbela antes de que se te olvide."
      />
      {uid ? <PlayForm play={null} /> : <SignInGate>Entra para escribir tus jugadas.</SignInGate>}
    </main>
  );
}
