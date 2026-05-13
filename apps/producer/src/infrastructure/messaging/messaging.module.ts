import { Module } from "@nestjs/common";
import { AmqpConfirmedPublisherService } from "./amqp-confirmed-publisher.service";
import { EVENT_PUBLISHER } from "../../application/ports/event-publisher.port";

@Module({
  providers: [
    AmqpConfirmedPublisherService,
    {
      provide: EVENT_PUBLISHER,
      useExisting: AmqpConfirmedPublisherService,
    },
  ],
  exports: [EVENT_PUBLISHER, AmqpConfirmedPublisherService],
})
export class MessagingModule {}
