import { createClientOnlyFn } from "@tanstack/react-start";
import {
  useInfiniteQuery,
  useMutation,
  useQuery,
  useQueryClient,
  type QueryClient,
} from "@tanstack/react-query";
import { useSession, useUid } from "@/hooks/use-session";
import { DEFAULT_ALIAS } from "@/lib/account";
import type { PlayFilters } from "@/data/play-search";
import type { Cursor, PlayDraft } from "@/lib/firebase/plays.client";
import type { UserPlay } from "@/types";

const api = createClientOnlyFn(() => import("@/lib/firebase/plays.client"));

// Todas las consultas llevan el usuario: lo que ve cada quien depende de su cuenta.
const keys = {
  all: (uid: string | null) => ["plays", uid] as const,
  one: (uid: string | null, id: string) => ["plays", uid, "one", id] as const,
  saved: (uid: string | null) => ["plays", uid, "saved"] as const,
  ratings: (uid: string | null) => ["plays", uid, "officialRatings"] as const,
  vote: (uid: string | null, id: string) => ["plays", uid, "vote", id] as const,
};

/** Deja lista cada ficha para que abra al instante desde una lista, sin volver a leerla. */
function remember(client: QueryClient, uid: string | null, plays: UserPlay[]) {
  for (const play of plays) client.setQueryData(keys.one(uid, play.id), play);
}

export function useCommunityPlays(filters: PlayFilters) {
  const uid = useUid();
  const client = useQueryClient();
  return useInfiniteQuery({
    queryKey: [...keys.all(uid), "community", filters],
    enabled: uid !== null,
    initialPageParam: null as Cursor | null,
    queryFn: async ({ pageParam }) => {
      const page = await (await api()).listCommunityPlays(filters, pageParam);
      remember(client, uid, page.plays);
      return page;
    },
    getNextPageParam: (page) => page.next,
  });
}

export function useOwnPlays() {
  const uid = useUid();
  const client = useQueryClient();
  return useQuery({
    queryKey: [...keys.all(uid), "own"],
    enabled: uid !== null,
    queryFn: async () => {
      const plays = await (await api()).listOwnPlays(uid!);
      remember(client, uid, plays);
      return plays;
    },
  });
}

function useSavedIds() {
  const uid = useUid();
  return useQuery({
    queryKey: keys.saved(uid),
    enabled: uid !== null,
    queryFn: async () => (await api()).listSavedIds(uid!),
  });
}

/** Las guardadas, en el orden en que se guardaron. `play` es null si ya no está disponible. */
export function useSavedPlays() {
  const uid = useUid();
  const client = useQueryClient();
  const saved = useSavedIds();
  const plays = useQuery({
    queryKey: [...keys.saved(uid), "plays", saved.data],
    enabled: saved.data !== undefined,
    queryFn: async () => {
      const { getPlay } = await api();
      // fetchQuery reutiliza las que ya se leyeron hace poco.
      const read = (id: string) =>
        client.fetchQuery({ queryKey: keys.one(uid, id), queryFn: () => getPlay(id) });
      return Promise.all(saved.data!.map(async (id) => ({ id, play: await read(id) })));
    },
    // Al quitar una, la lista sigue a la vista mientras se actualiza.
    placeholderData: (previous) => previous,
  });
  return {
    data: plays.data,
    error: saved.error ?? plays.error,
    refetch: () => (saved.error ? saved.refetch() : plays.refetch()),
  };
}

export function useUserPlay(id: string) {
  const uid = useUid();
  return useQuery({
    queryKey: keys.one(uid, id),
    enabled: uid !== null,
    queryFn: async () => (await api()).getPlay(id),
  });
}

/** Si la jugada está guardada, y cómo guardarla o quitarla. */
export function useSavedState(playId: string) {
  const uid = useUid();
  const client = useQueryClient();
  const saved = useSavedIds();
  const change = useMutation({
    mutationFn: async (next: boolean) => (await api()).setSaved(uid!, playId, next),
    onSuccess: (_, next) =>
      client.setQueryData<string[]>(keys.saved(uid), (ids = []) =>
        next ? [playId, ...ids] : ids.filter((id) => id !== playId),
      ),
  });
  return { saved: saved.data?.includes(playId), change };
}

export function useOfficialRatings(enabled: boolean) {
  const uid = useUid();
  return useQuery({
    queryKey: keys.ratings(uid),
    enabled: uid !== null && enabled,
    queryFn: async () => (await api()).listOfficialRatings(),
  });
}

/** La calificación de esta persona para una jugada, y cómo ponerla o cambiarla. */
export function useMyVote(playId: string, official: boolean) {
  const uid = useUid();
  const client = useQueryClient();
  const vote = useQuery({
    queryKey: keys.vote(uid, playId),
    enabled: uid !== null,
    queryFn: async () => (await api()).getMyVote(uid!, playId, official),
  });
  const rate = useMutation({
    mutationFn: async (value: number) => (await api()).ratePlay(uid!, playId, official, value),
    onSuccess: (_, value) => {
      client.setQueryData(keys.vote(uid, playId), value);
      return client.invalidateQueries({ queryKey: keys.all(uid) });
    },
  });
  return { vote, rate };
}

export function useSavePlay(previous: UserPlay | null) {
  const session = useSession();
  const client = useQueryClient();
  return useMutation({
    mutationFn: async (draft: PlayDraft) => {
      if (session.status !== "signedIn") throw new Error("Hace falta una sesión");
      const author = { uid: session.uid, alias: session.alias ?? DEFAULT_ALIAS };
      return (await api()).savePlay(author, draft, previous);
    },
    onSuccess: () => client.invalidateQueries({ queryKey: ["plays"] }),
  });
}

export function useDeletePlay() {
  const client = useQueryClient();
  return useMutation({
    mutationFn: async (play: UserPlay) => (await api()).removeContent("plays", play),
    // Sin esperar: la ficha se cierra antes de que la consulta descubra que ya no existe.
    onSuccess: () => void client.invalidateQueries({ queryKey: ["plays"] }),
  });
}
