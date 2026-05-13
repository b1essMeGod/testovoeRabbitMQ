import { Test, TestingModule } from "@nestjs/testing";
import { ConfigModule } from "@nestjs/config";
import configuration from "../../infrastructure/config/configuration";
import { TELEGRAM_GATEWAY } from "../ports/telegram-gateway.port";
import { SendNotificationUseCase } from "./send-notification.use-case";

describe("SendNotificationUseCase", () => {
  it("calls telegram gateway with default chat id from env", async () => {
    process.env.TELEGRAM_DEFAULT_CHAT_ID = "111";
    process.env.TELEGRAM_BOT_TOKEN = "dummy";

    const sent: Array<{ chatId: string; text: string }> = [];
    const module: TestingModule = await Test.createTestingModule({
      imports: [
        ConfigModule.forRoot({
          isGlobal: true,
          load: [configuration],
        }),
      ],
      providers: [
        SendNotificationUseCase,
        {
          provide: TELEGRAM_GATEWAY,
          useValue: {
            sendMessage: async (input: { chatId: string; text: string }) => {
              sent.push(input);
            },
          },
        },
      ],
    }).compile();

    const useCase = module.get(SendNotificationUseCase);
    await useCase.execute({
      eventId: "00000000-0000-4000-8000-000000000001",
      message: "hello",
    });

    expect(sent).toHaveLength(1);
    expect(sent[0].chatId).toBe("111");

    delete process.env.TELEGRAM_DEFAULT_CHAT_ID;
    delete process.env.TELEGRAM_BOT_TOKEN;
  });
});
