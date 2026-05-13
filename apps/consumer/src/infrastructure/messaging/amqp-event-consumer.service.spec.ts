import { Test, TestingModule } from "@nestjs/testing";
import { ConfigModule } from "@nestjs/config";
import { IDEMPOTENCY_STORE } from "../../application/ports/idempotency-store.port";
import { TELEGRAM_NOTIFIER } from "../../application/ports/telegram-notifier.port";
import configuration from "../config/configuration";
import { AmqpEventConsumerService } from "./amqp-event-consumer.service";

describe("AmqpEventConsumerService", () => {
  it("registers as injectable with mocked deps", async () => {
    const module: TestingModule = await Test.createTestingModule({
      imports: [
        ConfigModule.forRoot({
          isGlobal: true,
          load: [configuration],
        }),
      ],
      providers: [
        AmqpEventConsumerService,
        {
          provide: IDEMPOTENCY_STORE,
          useValue: {
            isProcessed: jest.fn().mockResolvedValue(false),
            markProcessed: jest.fn().mockResolvedValue(undefined),
          },
        },
        {
          provide: TELEGRAM_NOTIFIER,
          useValue: {
            notify: jest.fn().mockResolvedValue(undefined),
          },
        },
      ],
    }).compile();

    const svc = module.get(AmqpEventConsumerService);
    expect(svc).toBeDefined();
  });
});
