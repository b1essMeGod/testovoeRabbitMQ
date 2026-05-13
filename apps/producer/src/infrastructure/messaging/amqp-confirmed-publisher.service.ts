import { Injectable, Logger, OnModuleDestroy, OnModuleInit } from "@nestjs/common";
import { ConfigService } from "@nestjs/config";
import type { AppEvent } from "@repo/contracts";
import { EVENT_EXCHANGE } from "@repo/contracts";
import {
  connect,
  type ChannelModel,
  type ConfirmChannel,
} from "amqplib";
import {
  EVENT_PUBLISHER,
  type EventPublisherPort,
} from "../../application/ports/event-publisher.port";
import { assertEventTopologyConfirm } from "./amqp-topology";

function sleep(ms: number): Promise<void> {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

@Injectable()
export class AmqpConfirmedPublisherService
  implements EventPublisherPort, OnModuleInit, OnModuleDestroy
{
  private readonly logger = new Logger(AmqpConfirmedPublisherService.name);
  private connection: ChannelModel | null = null;
  private channel: ConfirmChannel | null = null;

  constructor(private readonly config: ConfigService) {}

  async onModuleInit(): Promise<void> {
    await this.connectWithRetry();
  }

  async onModuleDestroy(): Promise<void> {
    await this.closeQuietly();
  }

  private async closeQuietly(): Promise<void> {
    try {
      await this.channel?.close();
    } catch {
      /* ignore */
    }
    this.channel = null;
    try {
      await this.connection?.close();
    } catch {
      /* ignore */
    }
    this.connection = null;
  }

  private async connectWithRetry(): Promise<void> {
    const url = this.config.getOrThrow<string>("rabbitmq.url");
    const maxRetries = this.config.getOrThrow<number>("rabbitmq.publishMaxRetries");
    const baseDelayMs = this.config.getOrThrow<number>(
      "rabbitmq.publishBaseDelayMs",
    );

    let attempt = 0;
    // eslint-disable-next-line no-constant-condition
    while (true) {
      try {
        const conn = await connect(url);
        this.connection = conn;
        conn.on("error", (err: Error) => {
          this.logger.error(`RabbitMQ connection error: ${err.message}`);
        });
        conn.on("close", () => {
          this.logger.warn("RabbitMQ connection closed");
        });
        this.channel = await assertEventTopologyConfirm(conn);
        this.channel.on("error", (err: Error) => {
          this.logger.error(`RabbitMQ channel error: ${err.message}`);
        });
        this.logger.log("RabbitMQ publisher connected with confirm channel");
        return;
      } catch (err) {
        attempt += 1;
        const msg = err instanceof Error ? err.message : String(err);
        if (attempt > maxRetries) {
          this.logger.error(
            `Failed to connect to RabbitMQ after ${maxRetries} attempts: ${msg}`,
          );
          throw err;
        }
        const delay = baseDelayMs * 2 ** (attempt - 1);
        this.logger.warn(
          `RabbitMQ connect attempt ${attempt}/${maxRetries} failed (${msg}), retry in ${delay}ms`,
        );
        await this.closeQuietly();
        await sleep(delay);
      }
    }
  }

  private async ensureChannel(): Promise<ConfirmChannel> {
    if (this.channel) {
      return this.channel;
    }
    await this.connectWithRetry();
    if (!this.channel) {
      throw new Error("RabbitMQ channel is not available");
    }
    return this.channel;
  }

  async publish(event: AppEvent): Promise<void> {
    const maxRetries = this.config.getOrThrow<number>("rabbitmq.publishMaxRetries");
    const baseDelayMs = this.config.getOrThrow<number>(
      "rabbitmq.publishBaseDelayMs",
    );

    const body = Buffer.from(JSON.stringify(event), "utf8");
    let attempt = 0;

    while (attempt < maxRetries) {
      try {
        const ch = await this.ensureChannel();
        await new Promise<void>((resolve, reject) => {
          ch.publish(
            EVENT_EXCHANGE,
            `event.${event.type}`,
            body,
            {
              contentType: "application/json",
              persistent: true,
              messageId: event.eventId,
              correlationId: event.eventId,
              timestamp: Date.now(),
            },
            (err) => {
              if (err) reject(err);
              else resolve();
            },
          );
        });
        await ch.waitForConfirms();
        this.logger.log(`Published event ${event.eventId} (${event.type})`);
        return;
      } catch (err) {
        attempt += 1;
        const msg = err instanceof Error ? err.message : String(err);
        if (attempt >= maxRetries) {
          this.logger.error(
            `Publish failed for ${event.eventId} after ${maxRetries} attempts: ${msg}`,
          );
          throw err;
        }
        const delay = baseDelayMs * 2 ** (attempt - 1);
        this.logger.warn(
          `Publish attempt ${attempt}/${maxRetries} failed (${msg}), reconnect & retry in ${delay}ms`,
        );
        await this.closeQuietly();
        await sleep(delay);
      }
    }
  }
}
