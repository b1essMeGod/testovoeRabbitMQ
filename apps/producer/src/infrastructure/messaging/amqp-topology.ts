import type { ChannelModel, ConfirmChannel } from "amqplib";
import {
  DLX_EXCHANGE,
  EVENT_DLQ,
  EVENT_EXCHANGE,
  EVENT_QUEUE,
} from "@repo/contracts";

/**
 * Declares exchanges/queues so Producer and Consumer share the same topology.
 * Main queue dead-letters rejected messages to DLQ after TTL/max retries policy
 * is enforced by consumer nack without requeue; optional x-message-ttl on DLQ
 * can be added later.
 */
export async function assertEventTopology(
  connection: ChannelModel,
): Promise<void> {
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

export async function assertEventTopologyConfirm(
  connection: ChannelModel,
): Promise<ConfirmChannel> {
  const channel = await connection.createConfirmChannel();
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
  return channel;
}
