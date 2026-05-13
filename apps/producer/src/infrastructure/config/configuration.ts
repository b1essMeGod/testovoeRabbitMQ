export default () => ({
  producer: {
    port: parseInt(process.env.PRODUCER_PORT ?? "3001", 10),
  },
  rabbitmq: {
    url: process.env.RABBITMQ_URL ?? "amqp://guest:guest@localhost:5672",
    publishMaxRetries: parseInt(process.env.RMQ_PUBLISH_MAX_RETRIES ?? "5", 10),
    publishBaseDelayMs: parseInt(process.env.RMQ_PUBLISH_BASE_DELAY_MS ?? "200", 10),
  },
});
