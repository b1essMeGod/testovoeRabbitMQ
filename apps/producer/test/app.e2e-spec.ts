import { INestApplication, ValidationPipe } from "@nestjs/common";
import { Test } from "@nestjs/testing";
import { RabbitMQContainer, StartedRabbitMQContainer } from "@testcontainers/rabbitmq";
import { connect } from "amqplib";
import request from "supertest";
import { EVENT_QUEUE } from "@repo/contracts";
import { AppModule } from "../src/app.module";

jest.setTimeout(120_000);

const describeE2e =
  process.env.SKIP_TESTCONTAINERS === "1" ? describe.skip : describe;

describeE2e("Producer (e2e)", () => {
  let app: INestApplication;
  let rabbit: StartedRabbitMQContainer;

  beforeAll(async () => {
    rabbit = await new RabbitMQContainer("rabbitmq:3.13-management-alpine").start();
    process.env.RABBITMQ_URL = rabbit.getAmqpUrl();
    process.env.RMQ_PUBLISH_MAX_RETRIES = "8";
    process.env.RMQ_PUBLISH_BASE_DELAY_MS = "100";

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
    await rabbit?.stop();
    delete process.env.RABBITMQ_URL;
  });

  it("POST /api/v1/events publishes JSON to queue", async () => {
    const server = app.getHttpServer();
    const res = await request(server)
      .post("/api/v1/events")
      .send({ type: "e2e.test", payload: { hello: "world" } })
      .expect(201);

    expect(res.body.eventId).toBeDefined();
    expect(res.body.type).toBe("e2e.test");

    const conn = await connect(process.env.RABBITMQ_URL!);
    const ch = await conn.createChannel();
    const msg = await ch.get(EVENT_QUEUE, { noAck: true });
    await ch.close();
    await conn.close();

    if (msg === false || msg == null) {
      throw new Error("expected a message in queue");
    }
    const parsed = JSON.parse(msg.content.toString());
    expect(parsed.eventId).toBe(res.body.eventId);
    expect(parsed.payload.hello).toBe("world");
  });
});
