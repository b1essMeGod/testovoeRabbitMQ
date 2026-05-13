# Микросервисы: NestJS + RabbitMQ + Telegram

Монорепозиторий на **pnpm** с тремя сервисами:

- **producer** — REST API (Swagger) публикует события в RabbitMQ с **publisher confirms**, JSON и **ретраями** при сбоях.
- **consumer** — воркер с **ручным ack/nack**, **идемпотентностью** через Redis, HTTP-вызов **telegram-service**, при ошибке — **nack без requeue** → сообщение уходит в **DLQ** (`app.events.dlq`).
- **telegram** — REST API (Swagger) принимает уведомления и шлёт их в **Telegram Bot API** с ретраями на 429/5xx.

## Требования

- Node.js 20+
- pnpm 9 (`corepack enable`)
- Docker Desktop (для compose и e2e с Testcontainers)

## Быстрый старт (Docker)

1. Скопируйте переменные окружения:

   ```bash
   cp .env.example .env
   ```

2. Заполните в `.env` как минимум:

   - `TELEGRAM_BOT_TOKEN` — токен от [@BotFather](https://t.me/BotFather)
   - `TELEGRAM_DEFAULT_CHAT_ID` — ваш числовой chat id (например после `/start` у бота и запроса `getUpdates`). Я использую @userinfobot в тг для получения айди чата

3. Запуск:

   ```bash
   docker compose up --build
   ```

4. Проверка потока:

   ```bash
   curl -X POST http://localhost:3001/api/v1/events ^
     -H "Content-Type: application/json" ^
     -d "{\"type\":\"demo.event\",\"payload\":{\"msg\":\"hello\"}}"
   ```

   В Telegram придёт уведомление. Swagger: [http://localhost:3001/api/docs](http://localhost:3001/api/docs), [http://localhost:3003/api/docs](http://localhost:3003/api/docs).

## Локальная разработка (без Docker)

Поднимите RabbitMQ и Redis локально (или через compose только `rabbitmq` и `redis`), затем в трёх терминалах:

```bash
pnpm install
pnpm --filter @repo/contracts build
pnpm --filter producer start:dev
```

```bash
pnpm --filter consumer start:dev
```

```bash
pnpm --filter telegram start:dev
```

Переменные — как в `.env.example` (`RABBITMQ_URL`, `REDIS_URL`, `TELEGRAM_SERVICE_URL`, токен Telegram).

## Тесты

```bash
pnpm test
pnpm test:e2e
```

e2e **producer** поднимает RabbitMQ через Testcontainers (нужен запущенный Docker). Если Docker недоступен, выполните `set SKIP_TESTCONTAINERS=1` (Windows) или `SKIP_TESTCONTAINERS=1 pnpm test:e2e` — сценарий producer e2e будет пропущен.

## Очереди RabbitMQ

- Exchange: `app.events.exchange` (topic), DLX: `app.dlx` (direct).
- Очередь: `app.events` (durable, DLX), DLQ: `app.events.dlq`.
- Routing key публикации: `event.<type>`.

## Где хранить секреты

Только в **`.env`** на машине или в секретах CI. В репозиторий кладётся только [`.env.example`](.env.example). Для Docker Compose используется тот же `.env` в корне (см. `env_file` в [docker-compose.yml](docker-compose.yml)).

##В кратце, что нужно после скачивания тестовго:
- Завести бота, прописать токен и chat_id в .env.
- Поднять Docker Desktop, выполнить docker compose up --build.