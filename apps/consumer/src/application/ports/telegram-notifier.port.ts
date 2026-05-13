export const TELEGRAM_NOTIFIER = Symbol("TELEGRAM_NOTIFIER");

export interface TelegramNotifierPort {
  notify(input: {
    eventId: string;
    message: string;
  }): Promise<void>;
}
