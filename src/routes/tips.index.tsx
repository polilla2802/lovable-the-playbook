import { createFileRoute } from "@tanstack/react-router";
import { TipsScreen } from "@/components/jugada/tips-screen";
import { pageHead } from "@/data/metadata";
export const Route = createFileRoute("/tips/")({
  head: () => pageHead("Tips | La Jugada"),
  component: Page,
});
function Page() {
  return <TipsScreen {...Route.useSearch()} />;
}
