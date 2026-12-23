export type EventMap = Record<string, unknown>;

export interface EventBus<E extends EventMap> {
  on<K extends keyof E>(type: K, handler: (payload: E[K]) => void): () => void;
  emit<K extends keyof E>(type: K, payload: E[K]): void;
}

export interface EventBusOptions {
  onHandlerError?: (error: unknown) => void;
}

export function createEventBus<E extends EventMap>(options: EventBusOptions = {}): EventBus<E> {
  const handlers = new Map<keyof E, Set<(payload: never) => void>>();
  const reportError =
    options.onHandlerError ??
    ((error: unknown) => {
      console.error(error);
    });

  return {
    on(type, handler) {
      let set = handlers.get(type);
      if (!set) {
        set = new Set();
        handlers.set(type, set);
      }
      set.add(handler);
      return () => set.delete(handler);
    },
    emit(type, payload) {
      for (const handler of [...(handlers.get(type) ?? [])]) {
        try {
          (handler as (p: E[typeof type]) => void)(payload);
        } catch (error) {
          reportError(error);
        }
      }
    },
  };
}
