import type { AsseEventMap } from './payloads.js';

const EVENT_PREFIX = 'asse:';

/**
 * Analytics extension point — not for MFE functional logic.
 * Cross-MFE communication is handled via URL query params (INV-06).
 * Use `on()` in the Shell or an analytics layer to subscribe to domain events.
 */
export interface EventBus {
  emit<K extends keyof AsseEventMap>(event: K, payload: AsseEventMap[K]): void;
  on<K extends keyof AsseEventMap>(
    event: K,
    handler: (payload: AsseEventMap[K]) => void
  ): () => void;
}

export function createEventBus(target: EventTarget = window): EventBus {
  return {
    emit<K extends keyof AsseEventMap>(event: K, payload: AsseEventMap[K]): void {
      target.dispatchEvent(
        new CustomEvent(`${EVENT_PREFIX}${event}`, {
          detail: payload,
          bubbles: false,
          cancelable: false,
        })
      );
    },

    on<K extends keyof AsseEventMap>(
      event: K,
      handler: (payload: AsseEventMap[K]) => void
    ): () => void {
      const listener = (e: Event) => {
        handler((e as CustomEvent<AsseEventMap[K]>).detail);
      };
      target.addEventListener(`${EVENT_PREFIX}${event}`, listener);
      return () => target.removeEventListener(`${EVENT_PREFIX}${event}`, listener);
    },
  };
}
