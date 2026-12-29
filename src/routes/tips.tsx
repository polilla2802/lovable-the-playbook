import { createFileRoute, Outlet } from "@tanstack/react-router";
import { parseTipSearch } from "@/data/play-search";
export const Route = createFileRoute("/tips")({
  validateSearch: parseTipSearch,
  component: () => <Outlet />,
});
