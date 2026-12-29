import { createFileRoute } from "@tanstack/react-router";
import { PlaysScreen } from "@/components/jugada/screens";
import { pageHead } from "@/data/metadata";
export const Route = createFileRoute("/jugadas/")({
  validateSearch: (s: Record<string, unknown>): { level?: string; type?: string } => ({
    ...(typeof s["level"] === "string" ? { level: s["level"] } : {}),
    ...(typeof s["type"] === "string" ? { type: s["type"] } : {}),
  }),
  head: () => pageHead("Las jugadas | La Jugada"),
  component: Page,
});
function Page() {
  const search = Route.useSearch();
  return <PlaysScreen {...search} />;
}
