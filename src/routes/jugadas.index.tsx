import { createFileRoute } from "@tanstack/react-router";
import { PlaysScreen } from "@/components/jugada/screens";
import { pageHead } from "@/data/metadata";
export const Route = createFileRoute("/jugadas/")({
  head: () => pageHead("Las jugadas | La Jugada"),
  component: Page,
});
function Page() {
  return <PlaysScreen {...Route.useSearch()} />;
}
