import { createFileRoute } from "@tanstack/react-router";
import { HomeScreen } from "@/components/jugada/screens";
import { pageHead } from "@/data/metadata";
export const Route = createFileRoute("/")({
  head: () => pageHead("La Jugada | Piropos y frases para romper el hielo"),
  component: HomeScreen,
});
