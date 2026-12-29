import { createFileRoute } from "@tanstack/react-router";
import { PageHeading } from "@/components/jugada/screens";
import { SignInGate } from "@/components/jugada/states";
import { TipForm } from "@/components/jugada/tip-form";
import { pageHead } from "@/data/metadata";
import { useUid } from "@/hooks/use-session";
export const Route = createFileRoute("/tips/nuevo")({
  head: () => pageHead("Nuevo tip | La Jugada"),
  component: Page,
});
function Page() {
  const uid = useUid();
  return (
    <main className="section-screen">
      <PageHeading
        label="LO APRENDISTE A LA MALA"
        title="Nuevo tip"
        subtitle="Cuéntalo y ahórrale el ridículo a otro."
      />
      {uid ? <TipForm tip={null} /> : <SignInGate>Entra para compartir tus tips.</SignInGate>}
    </main>
  );
}
