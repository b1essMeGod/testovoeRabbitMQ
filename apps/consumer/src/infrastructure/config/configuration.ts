export default () => ({
  consumer: {
    httpPort: parseInt(process.env.CONSUMER_HTTP_PORT ?? "3002", 10),
  },
  rabbitmq: {
    url: process.env.RABBITMQ_URL ?? "amqp://guest:guest@localhost:5672",
    prefetch: parseInt(process.env.RMQ_PREFETCH ?? "10", 10),
  },
  redis: {
    url: process.env.REDIS_URL ?? "redis://localhost:6379",
    idempotencyTtlSec: parseInt(process.env.REDIS_IDEM_TTL_SEC ?? "86400", 10),
  },
  telegramService: {
    baseUrl: process.env.TELEGRAM_SERVICE_URL ?? "http://localhost:3003",
    maxRetries: parseInt(process.env.NOTIFY_HTTP_MAX_RETRIES ?? "3", 10),
    baseDelayMs: parseInt(process.env.NOTIFY_HTTP_BASE_DELAY_MS ?? "300", 10),
  },
});
