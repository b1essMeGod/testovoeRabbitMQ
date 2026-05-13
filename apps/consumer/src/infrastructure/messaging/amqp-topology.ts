import type { ChannelModel } from "amqplib";
import {
  DLX_EXCHANGE,
  EVENT_DLQ,
  EVENT_EXCHANGE,
  EVENT_QUEUE,
} from "@repo/contracts";

export async function assertEventTopology(connection: ChannelModel): Promise<void> {
  const channel = await connection.createChannel();
  try {
    await channel.assertExchange(EVENT_EXCHANGE, "topic", { durable: true });
    await channel.assertExchange(DLX_EXCHANGE, "direct", { durable: true });

    await channel.assertQueue(EVENT_DLQ, {
      durable: true,
    });
    await channel.bindQueue(EVENT_DLQ, DLX_EXCHANGE, "dead");

    await channel.assertQueue(EVENT_QUEUE, {
      durable: true,
      deadLetterExchange: DLX_EXCHANGE,
      deadLetterRoutingKey: "dead",
    });
    await channel.bindQueue(EVENT_QUEUE, EVENT_EXCHANGE, "event.#");
  } finally {
    await channel.close();
  }
}
