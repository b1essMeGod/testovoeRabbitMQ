import { Module } from "@nestjs/common";
import { AxiosTelegramGatewayService } from "../infrastructure/telegram/axios-telegram-gateway.service";
import { TELEGRAM_GATEWAY } from "../application/ports/telegram-gateway.port";
import { SendNotificationUseCase } from "../application/use-cases/send-notification.use-case";
import { NotificationsController } from "./notifications.controller";

@Module({
  controllers: [NotificationsController],
  providers: [
    SendNotificationUseCase,
    AxiosTelegramGatewayService,
    {
      provide: TELEGRAM_GATEWAY,
      useExisting: AxiosTelegramGatewayService,
    },
  ],
})
export class NotificationsModule {}
