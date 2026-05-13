import { Module } from "@nestjs/common";
import { ConfigModule } from "@nestjs/config";
import configuration from "./infrastructure/config/configuration";
import { MessagingModule } from "./infrastructure/messaging/messaging.module";
import { EventsModule } from "./presentation/events.module";

@Module({
  imports: [
    ConfigModule.forRoot({
      isGlobal: true,
      load: [configuration],
    }),
    MessagingModule,
    EventsModule,
  ],
})
export class AppModule {}
