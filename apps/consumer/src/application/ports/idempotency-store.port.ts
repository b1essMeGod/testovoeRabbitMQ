export const IDEMPOTENCY_STORE = Symbol("IDEMPOTENCY_STORE");

export interface IdempotencyStorePort {
  /** Returns true if this event was already fully processed (safe to ack & skip). */
  isProcessed(eventId: string): Promise<boolean>;
  /** Marks event as processed after successful side effects. */
  markProcessed(eventId: string, ttlSec: number): Promise<void>;
}
