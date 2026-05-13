import { Global, Module } from "@nestjs/common";
import { AmqpEventConsumerService } from "../messaging/amqp-event-consumer.service";
import { HttpTelegramNotifierService } from "../http/http-telegram-notifier.service";
import { RedisIdempotencyStoreService } from "../redis/redis-idempotency-store.service";
import { IDEMPOTENCY_STORE } from "../../application/ports/idempotency-store.port";
import { TELEGRAM_NOTIFIER } from "../../application/ports/telegram-notifier.port";

@Global()
@Module({
  providers: [
    AmqpEventConsumerService,
    RedisIdempotencyStoreService,
    HttpTelegramNotifierService,
    {
      provide: IDEMPOTENCY_STORE,
      useExisting: RedisIdempotencyStoreService,
    },
    {
      provide: TELEGRAM_NOTIFIER,
      useExisting: HttpTelegramNotifierService,
    },
  ],
  exports: [IDEMPOTENCY_STORE, TELEGRAM_NOTIFIER],
})
export class ProcessingModule {}
