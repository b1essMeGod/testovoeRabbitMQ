export const TELEGRAM_GATEWAY = Symbol("TELEGRAM_GATEWAY");

export interface TelegramGatewayPort {
  sendMessage(input: {
    chatId: string;
    text: string;
    parseMode?: string;
  }): Promise<void>;
}
