import { Module } from "@nestjs/common";
import { ConfigModule } from "@nestjs/config";
import configuration from "./infrastructure/config/configuration";
import { NotificationsModule } from "./presentation/notifications.module";

@Module({
  imports: [
    ConfigModule.forRoot({
      isGlobal: true,
      load: [configuration],
    }),
    NotificationsModule,
  ],
})
export class AppModule {}
