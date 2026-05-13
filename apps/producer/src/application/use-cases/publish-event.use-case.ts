import { Inject, Injectable } from "@nestjs/common";
import type { AppEvent } from "@repo/contracts";
import { v4 as uuidv4 } from "uuid";
import {
  EVENT_PUBLISHER,
  type EventPublisherPort,
} from "../ports/event-publisher.port";

export interface PublishEventInput {
  eventId?: string;
  type: string;
  payload: Record<string, unknown>;
  occurredAt?: string;
}

@Injectable()
export class PublishEventUseCase {
  constructor(
    @Inject(EVENT_PUBLISHER)
    private readonly publisher: EventPublisherPort,
  ) {}

  async execute(input: PublishEventInput): Promise<AppEvent> {
    const event: AppEvent = {
      eventId: input.eventId ?? uuidv4(),
      type: input.type,
      payload: input.payload,
      occurredAt: input.occurredAt ?? new Date().toISOString(),
    };
    await this.publisher.publish(event);
    return event;
  }
}
