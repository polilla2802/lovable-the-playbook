import { createFileRoute } from "@tanstack/react-router";
import { AccountScreen } from "@/components/jugada/account-screen";
import { pageHead } from "@/data/metadata";
export const Route = createFileRoute("/cuenta")({
  // Solo acepta direcciones de la app: un enlace ajeno no puede sacar a nadie de aquí.
  validateSearch: (s: Record<string, unknown>): { volver?: string } =>
    typeof s["volver"] === "string" && /^\/(?![/\\])/.test(s["volver"])
      ? { volver: s["volver"] }
      : {},
  head: () => pageHead("Tu cuenta | La Jugada"),
  component: Page,
});
function Page() {
  return <AccountScreen returnTo={Route.useSearch().volver} />;
}
