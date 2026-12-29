/**
 * Para efectos que se suscriben a algo cargado bajo demanda. Si el componente se desmonta antes
 * de que termine la carga, la suscripción se cancela en cuanto empieza.
 */
export function lazySubscription(
  start: () => Promise<() => void>,
  onError: (error: unknown) => void,
): () => void {
  let stop: (() => void) | null = null;
  let finished = false;
  start().then(
    (unsubscribe) => {
      if (finished) unsubscribe();
      else stop = unsubscribe;
    },
    (error: unknown) => {
      if (!finished) onError(error);
    },
  );
  return () => {
    finished = true;
    stop?.();
  };
}
