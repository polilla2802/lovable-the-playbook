import { QueryClient } from "@tanstack/react-query";
import { createRouter } from "@tanstack/react-router";
import { isDenied } from "@/lib/firebase/errors";
import { routeTree } from "./routeTree.gen";

export const getRouter = () => {
  // One client per request: a module-level QueryClient leaks cached data between SSR requests.
  const queryClient = new QueryClient({
    defaultOptions: {
      queries: {
        // Firestore cobra por lectura: no repetir consultas al volver a la app o a una pantalla.
        staleTime: 5 * 60_000,
        refetchOnWindowFocus: false,
        // Firestore maneja la falta de conexión por su cuenta.
        networkMode: "always",
        retry: (failures, error) => failures < 2 && !isDenied(error),
      },
      mutations: { networkMode: "always" },
    },
  });

  const router = createRouter({
    routeTree,
    context: { queryClient },
    scrollRestoration: true,
    // Lets Query own freshness; set caching defaults on the QueryClient, not the router.
    defaultPreloadStaleTime: 0,
  });

  return router;
};
