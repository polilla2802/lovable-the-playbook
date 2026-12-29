import { createFileRoute } from "@tanstack/react-router";
import { ScoreboardScreen } from "@/components/jugada/screens";
import { pageHead } from "@/data/metadata";
export const Route = createFileRoute("/marcador")({
  head: () => pageHead("El marcador | La Jugada"),
  component: ScoreboardScreen,
});
