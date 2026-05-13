import { Inject, Injectable, Logger } from "@nestjs/common";
import { ConfigService } from "@nestjs/config";
import {
  TELEGRAM_GATEWAY,
  type TelegramGatewayPort,
} from "../ports/telegram-gateway.port";

export interface SendNotificationInput {
  eventId: string;
  message: string;
  parseMode?: string;
  chatId?: string;
}

@Injectable()
export class SendNotificationUseCase {
  private readonly logger = new Logger(SendNotificationUseCase.name);

  constructor(
    private readonly config: ConfigService,
    @Inject(TELEGRAM_GATEWAY)
    private readonly telegram: TelegramGatewayPort,
  ) {}

  async execute(input: SendNotificationInput): Promise<{ delivered: boolean }> {
    const defaultChat = this.config.get<string>("telegram.defaultChatId");
    const chatId = input.chatId ?? defaultChat;
    if (!chatId) {
      this.logger.error("No chatId provided and TELEGRAM_DEFAULT_CHAT_ID is empty");
      throw new Error("chatId is required");
    }

    const text = [`eventId: ${input.eventId}`, "", input.message].join("\n");
    await this.telegram.sendMessage({
      chatId,
      text,
      parseMode: input.parseMode,
    });
    return { delivered: true };
  }
}
