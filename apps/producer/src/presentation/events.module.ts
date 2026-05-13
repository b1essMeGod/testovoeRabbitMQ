import { Module } from "@nestjs/common";
import { MessagingModule } from "../infrastructure/messaging/messaging.module";
import { PublishEventUseCase } from "../application/use-cases/publish-event.use-case";
import { EventsController } from "./events.controller";

@Module({
  imports: [MessagingModule],
  controllers: [EventsController],
  providers: [PublishEventUseCase],
})
export class EventsModule {}
