import { Link } from "@tanstack/react-router";
import { ArrowRight, ChevronRight, Lightbulb, Plus, X } from "lucide-react";
import { toast } from "sonner";
import { Drawer, DrawerContent, DrawerTitle, DrawerDescription } from "@/components/ui/drawer";
import { parseTipSearch, tipCategories, type TipSearch } from "@/data/play-search";
import { useCloseSheet } from "@/hooks/use-close-sheet";
import { useUid } from "@/hooks/use-session";
import { useCommunityTips, useDeleteTip, useOwnTips } from "@/hooks/use-tips";
import type { Tip } from "@/types";
import { ManualTabs, PageHeading } from "./screens";
import { LoadError, SignInGate, Waiting } from "./states";
import { Byline, InstantPhoto, OwnerTools } from "./user-content";
import { Ornament } from "./visuals";

const categoryLabel = (tip: Tip) => tipCategories.find((c) => c.value === tip.category)?.label;

function TipList({ lista, categoria }: TipSearch) {
  const own = lista === "mios";
  const community = useCommunityTips(categoria, !own);
  const mine = useOwnTips(own);
  const { data, error, refetch } = own ? mine : community;
  if (!data)
    return error ? <LoadError error={error} onRetry={() => void refetch()} /> : <Waiting />;
  const tips = own
    ? (mine.data ?? []).filter((tip) => !categoria || tip.category === categoria)
    : (community.data?.pages.flatMap((page) => page.tips) ?? []);
  return (
    <>
      {tips.map((tip) => (
        <Link key={tip.id} className="tip-row" to="/tips/$id" params={{ id: tip.id }} search>
          <div className="row-main">
            <h3>{tip.title}</h3>
            <p>{tip.content}</p>
            <div className="row-caption">
              <span className="type-label">{categoryLabel(tip)}</span>
              <Byline content={tip} />
            </div>
          </div>
          <ChevronRight size={19} />
        </Link>
      ))}
      {!tips.length && (
        <div className="empty-state">
          <Lightbulb />
          <p>
            {categoria
              ? "Aquí no hay tips todavía. Prueba otra categoría."
              : own
                ? "Todavía no escribes ninguno. Algo habrás aprendido de tantas bateadas."
                : "Nadie ha compartido un tip todavía. Alguien tiene que ser el primero."}
          </p>
        </div>
      )}
      {!own && community.hasNextPage && (
        <button
          className="secondary-button"
          disabled={community.isFetchingNextPage}
          onClick={() => void community.fetchNextPage()}
        >
          {community.isFetchingNextPage ? "Un momento…" : "Ver más"}
        </button>
      )}
    </>
  );
}

export function TipsScreen(props: TipSearch) {
  // Igual que en PlaysScreen: solo quedan los filtros válidos.
  const { lista, categoria } = parseTipSearch({ ...props });
  const uid = useUid();
  return (
    <main className="section-screen">
      <PageHeading
        label="LO QUE NO VIENE EN EL MANUAL"
        title="Tips"
        subtitle="De gente que ya metió la pata para que tú no tengas que hacerlo."
      />
      <ManualTabs current="/tips" />
      {!uid ? (
        <SignInGate>Entra para leer los tips de los demás y compartir los tuyos.</SignInGate>
      ) : (
        <>
          <nav className="type-tabs" aria-label="Elegir lista">
            {(
              [
                { value: undefined, label: "De todos" },
                { value: "mios", label: "Míos" },
              ] as const
            ).map((o) => (
              <Link
                key={o.label}
                to="/tips"
                search={{ ...(o.value && { lista: o.value }), ...(categoria && { categoria }) }}
                className={lista === o.value ? "selected" : ""}
                aria-current={lista === o.value ? "page" : undefined}
              >
                {o.label}
              </Link>
            ))}
          </nav>
          <nav className="category-tabs" aria-label="Filtrar por categoría">
            {[{ value: undefined, label: "Todos" }, ...tipCategories].map((c) => (
              <Link
                key={c.label}
                to="/tips"
                search={{ ...(lista && { lista }), ...(c.value && { categoria: c.value }) }}
                className={categoria === c.value ? "selected" : ""}
                aria-current={categoria === c.value ? "page" : undefined}
              >
                {c.label}
              </Link>
            ))}
          </nav>
          <Link to="/tips/nuevo" className="primary-button">
            <Plus size={19} /> COMPARTIR UN TIP
          </Link>
          <TipList {...(lista && { lista })} {...(categoria && { categoria })} />
        </>
      )}
    </main>
  );
}

export function TipReader({ tip }: { tip: Tip }) {
  const close = useCloseSheet("/tips");
  const uid = useUid();
  const remove = useDeleteTip();
  return (
    <Drawer
      open
      onOpenChange={(open) => {
        if (!open) close();
      }}
      shouldScaleBackground={false}
    >
      <DrawerContent className="play-sheet tip-sheet">
        <div className="sheet-scroll">
          <button className="close-button" aria-label="Cerrar tip" onClick={close}>
            <X size={20} />
          </button>
          <p className="eyebrow">{categoryLabel(tip)}</p>
          <DrawerTitle className="sheet-title">{tip.title}</DrawerTitle>
          <DrawerDescription asChild>
            <div>
              <Byline content={tip} />
            </div>
          </DrawerDescription>
          <Ornament />
          {tip.image && <InstantPhoto image={tip.image} alt={`Foto de ${tip.title}`} />}
          <p className="tip-body">{tip.content}</p>
          {tip.ownerId === uid && (
            <OwnerTools
              editLink={
                <Link className="paper-button" to="/tips/$id/editar" params={{ id: tip.id }} search>
                  Editar
                </Link>
              }
              warning="¿Borrarlo para siempre?"
              onDelete={async () => {
                await remove.mutateAsync(tip);
                toast("Tip borrado.");
                close();
              }}
            />
          )}
        </div>
        <div className="sheet-action">
          <button className="primary-button" onClick={close}>
            ENTENDIDO <ArrowRight size={18} />
          </button>
        </div>
      </DrawerContent>
    </Drawer>
  );
}
