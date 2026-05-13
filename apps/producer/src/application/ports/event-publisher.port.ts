import type { AppEvent } from "@repo/contracts";

export const EVENT_PUBLISHER = Symbol("EVENT_PUBLISHER");

export interface EventPublisherPort {
  publish(event: AppEvent): Promise<void>;
}
