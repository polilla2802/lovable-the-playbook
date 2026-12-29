import { createClientOnlyFn } from "@tanstack/react-start";
import { useInfiniteQuery, useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { useSession, useUid } from "@/hooks/use-session";
import { DEFAULT_ALIAS } from "@/lib/account";
import type { Cursor, TipDraft } from "@/lib/firebase/tips.client";
import type { Tip, TipCategory } from "@/types";

const api = createClientOnlyFn(() => import("@/lib/firebase/tips.client"));

const oneTip = (uid: string | null, id: string) => ["tips", uid, "one", id] as const;

export function useCommunityTips(category: TipCategory | undefined, enabled: boolean) {
  const uid = useUid();
  const client = useQueryClient();
  return useInfiniteQuery({
    queryKey: ["tips", uid, "community", category ?? "todas"],
    enabled: uid !== null && enabled,
    initialPageParam: null as Cursor | null,
    queryFn: async ({ pageParam }) => {
      const page = await (await api()).listCommunityTips(category, pageParam);
      for (const tip of page.tips) client.setQueryData(oneTip(uid, tip.id), tip);
      return page;
    },
    getNextPageParam: (page) => page.next,
  });
}

export function useOwnTips(enabled: boolean) {
  const uid = useUid();
  const client = useQueryClient();
  return useQuery({
    queryKey: ["tips", uid, "own"],
    enabled: uid !== null && enabled,
    queryFn: async () => {
      const tips = await (await api()).listOwnTips(uid!);
      for (const tip of tips) client.setQueryData(oneTip(uid, tip.id), tip);
      return tips;
    },
  });
}

export function useTip(id: string) {
  const uid = useUid();
  return useQuery({
    queryKey: oneTip(uid, id),
    enabled: uid !== null,
    queryFn: async () => (await api()).getTip(id),
  });
}

export function useSaveTip(previous: Tip | null) {
  const session = useSession();
  const client = useQueryClient();
  return useMutation({
    mutationFn: async (draft: TipDraft) => {
      if (session.status !== "signedIn") throw new Error("Hace falta una sesión");
      const author = { uid: session.uid, alias: session.alias ?? DEFAULT_ALIAS };
      return (await api()).saveTip(author, draft, previous);
    },
    onSuccess: () => client.invalidateQueries({ queryKey: ["tips"] }),
  });
}

export function useDeleteTip() {
  const client = useQueryClient();
  return useMutation({
    mutationFn: async (tip: Tip) => (await api()).removeContent("tips", tip),
    // Sin esperar: el panel se cierra antes de que la consulta descubra que ya no existe.
    onSuccess: () => void client.invalidateQueries({ queryKey: ["tips"] }),
  });
}
