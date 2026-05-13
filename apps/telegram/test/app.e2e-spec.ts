import { INestApplication, ValidationPipe } from "@nestjs/common";
import { Test } from "@nestjs/testing";
import nock from "nock";
import request from "supertest";
import { AppModule } from "../src/app.module";

describe("Telegram service (e2e)", () => {
  let app: INestApplication;

  beforeAll(async () => {
    process.env.TELEGRAM_BOT_TOKEN = "TEST_TOKEN";
    process.env.TELEGRAM_DEFAULT_CHAT_ID = "12345";
    process.env.TELEGRAM_API_BASE_URL = "https://api.telegram.org";
    process.env.TELEGRAM_MAX_RETRIES = "3";
    process.env.TELEGRAM_BASE_DELAY_MS = "10";

    const moduleRef = await Test.createTestingModule({
      imports: [AppModule],
    }).compile();

    app = moduleRef.createNestApplication();
    app.setGlobalPrefix("api");
    app.useGlobalPipes(
      new ValidationPipe({
        whitelist: true,
        forbidNonWhitelisted: true,
        transform: true,
      }),
    );
    await app.init();
  });

  afterAll(async () => {
    await app?.close();
    nock.cleanAll();
    delete process.env.TELEGRAM_BOT_TOKEN;
    delete process.env.TELEGRAM_DEFAULT_CHAT_ID;
  });

  it("POST /api/v1/notifications calls Telegram API", async () => {
    nock("https://api.telegram.org")
      .post("/botTEST_TOKEN/sendMessage")
      .reply(200, { ok: true, result: { message_id: 1 } });

    const res = await request(app.getHttpServer())
      .post("/api/v1/notifications")
      .send({
        eventId: "00000000-0000-4000-8000-000000000099",
        message: "hello from e2e",
      })
      .expect(200);

    expect(res.body.delivered).toBe(true);
    expect(nock.isDone()).toBe(true);
  });
});
