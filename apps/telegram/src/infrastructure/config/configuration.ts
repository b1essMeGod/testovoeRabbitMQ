export default () => ({
  telegram: {
    port: parseInt(process.env.TELEGRAM_PORT ?? "3003", 10),
    botToken: process.env.TELEGRAM_BOT_TOKEN ?? "",
    defaultChatId: process.env.TELEGRAM_DEFAULT_CHAT_ID ?? "",
    apiBaseUrl: process.env.TELEGRAM_API_BASE_URL ?? "https://api.telegram.org",
    maxRetries: parseInt(process.env.TELEGRAM_MAX_RETRIES ?? "5", 10),
    baseDelayMs: parseInt(process.env.TELEGRAM_BASE_DELAY_MS ?? "300", 10),
  },
});
