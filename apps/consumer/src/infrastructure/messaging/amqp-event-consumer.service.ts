import {
  Inject,
  Injectable,
  Logger,
  OnModuleDestroy,
  OnModuleInit,
} from "@nestjs/common";
import {
  IDEMPOTENCY_STORE,
  type IdempotencyStorePort,
} from "../../application/ports/idempotency-store.port";
import {
  TELEGRAM_NOTIFIER,
  type TelegramNotifierPort,
} from "../../application/ports/telegram-notifier.port";
import { ConfigService } from "@nestjs/config";
import type { AppEvent } from "@repo/contracts";
import { EVENT_QUEUE } from "@repo/contracts";
import {
  connect,
  type Channel,
  type ChannelModel,
  type ConsumeMessage,
} from "amqplib";
import { assertEventTopology } from "./amqp-topology";

@Injectable()
export class AmqpEventConsumerService implements OnModuleInit, OnModuleDestroy {
  private readonly logger = new Logger(AmqpEventConsumerService.name);
  private connection: ChannelModel | null = null;
  private channel: Channel | null = null;

  constructor(
    private readonly config: ConfigService,
    @Inject(IDEMPOTENCY_STORE)
    private readonly idempotency: IdempotencyStorePort,
    @Inject(TELEGRAM_NOTIFIER)
    private readonly notifier: TelegramNotifierPort,
  ) {}

  async onModuleInit(): Promise<void> {
    const url = this.config.getOrThrow<string>("rabbitmq.url");
    const prefetch = this.config.getOrThrow<number>("rabbitmq.prefetch");

    this.connection = await connect(url);
    this.connection.on("error", (err: Error) =>
      this.logger.error(`RabbitMQ connection error: ${err.message}`),
    );

    await assertEventTopology(this.connection);
    this.channel = await this.connection.createChannel();
    await this.channel.prefetch(prefetch);

    await this.channel.consume(
      EVENT_QUEUE,
      (msg: ConsumeMessage | null) => {
        void this.handleMessage(msg);
      },
      { noAck: false },
    );

    this.logger.log(`Consuming queue ${EVENT_QUEUE} (manual ack, prefetch=${prefetch})`);
  }

  async onModuleDestroy(): Promise<void> {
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

  private formatMessage(event: AppEvent): string {
    const pretty = JSON.stringify(event.payload, null, 2);
    return [`type: ${event.type}`, `occurredAt: ${event.occurredAt}`, "", pretty].join("\n");
  }

  private async handleMessage(msg: ConsumeMessage | null): Promise<void> {
    if (!msg || !this.channel) {
      return;
    }

    const ch = this.channel;
    let event: AppEvent;
    try {
      event = JSON.parse(msg.content.toString()) as AppEvent;
    } catch (err) {
      const m = err instanceof Error ? err.message : String(err);
      this.logger.error(`Invalid JSON, sending to DLQ via nack: ${m}`);
      ch.nack(msg, false, false);
      return;
    }

    const ttl = this.config.getOrThrow<number>("redis.idempotencyTtlSec");

    try {
      if (await this.idempotency.isProcessed(event.eventId)) {
        this.logger.warn(`Duplicate event ${event.eventId} (${event.type}) — ack without notify`);
        ch.ack(msg);
        return;
      }

      await this.notifier.notify({
        eventId: event.eventId,
        message: this.formatMessage(event),
      });

      await this.idempotency.markProcessed(event.eventId, ttl);
      ch.ack(msg);
      this.logger.log(`Processed event ${event.eventId} (${event.type})`);
    } catch (err) {
      const m = err instanceof Error ? err.message : String(err);
      this.logger.error(`Failed processing ${event.eventId}: ${m} — nack to DLX`);
      ch.nack(msg, false, false);
    }
  }
}
