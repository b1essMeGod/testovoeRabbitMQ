/**
 * Shared contract for events flowing Producer → RabbitMQ → Consumer → Telegram service.
 */
export interface AppEvent {
  /** Client-supplied or server-generated UUID for idempotency */
  eventId: string;
  /** Logical event name, e.g. "order.created" */
  type: string;
  /** Arbitrary JSON-serializable payload */
  payload: Record<string, unknown>;
  /** ISO-8601 timestamp */
  occurredAt: string;
}

export const EVENT_QUEUE = "app.events";
export const EVENT_DLQ = "app.events.dlq";
export const EVENT_EXCHANGE = "app.events.exchange";
export const DLX_EXCHANGE = "app.dlx";
