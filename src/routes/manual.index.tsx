import { createFileRoute } from "@tanstack/react-router";
import { ManualScreen } from "@/components/jugada/screens";
import { pageHead } from "@/data/metadata";
export const Route = createFileRoute("/manual/")({
  head: () => pageHead("El manual | La Jugada"),
  component: ManualScreen,
});
