import { createFileRoute, Outlet } from "@tanstack/react-router";
import { parsePlaySearch } from "@/data/play-search";
export const Route = createFileRoute("/jugadas")({
  validateSearch: parsePlaySearch,
  component: () => <Outlet />,
});
