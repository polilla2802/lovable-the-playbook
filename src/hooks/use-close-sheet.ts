import { useRouter } from "@tanstack/react-router";

/**
 * Cierra un panel regresando a donde estaba la persona, con sus filtros. Si llegó por un enlace
 * directo no hay a dónde regresar, así que va a la lista.
 */
export function useCloseSheet(list: "/jugadas" | "/tips") {
  const router = useRouter();
  return () => {
    if (router.history.canGoBack()) router.history.back();
    else void router.navigate({ to: list, search: true, replace: true });
  };
}
