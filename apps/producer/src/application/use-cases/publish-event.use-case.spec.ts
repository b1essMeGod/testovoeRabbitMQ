import { Test, TestingModule } from "@nestjs/testing";
import type { AppEvent } from "@repo/contracts";
import { EVENT_PUBLISHER } from "../ports/event-publisher.port";
import { PublishEventUseCase } from "./publish-event.use-case";

describe("PublishEventUseCase", () => {
  it("generates eventId and publishes", async () => {
    const published: AppEvent[] = [];
    const module: TestingModule = await Test.createTestingModule({
      providers: [
        PublishEventUseCase,
        {
          provide: EVENT_PUBLISHER,
          useValue: {
            publish: async (e: AppEvent) => {
              published.push(e);
            },
          },
        },
      ],
    }).compile();

    const useCase = module.get(PublishEventUseCase);
    const result = await useCase.execute({
      type: "demo",
      payload: { a: 1 },
    });
    expect(result.eventId).toBeDefined();
    expect(result.type).toBe("demo");
    expect(published).toHaveLength(1);
    expect(published[0].eventId).toBe(result.eventId);
  });
});
