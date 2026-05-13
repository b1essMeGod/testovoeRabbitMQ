import { Body, Controller, HttpCode, HttpStatus, Post } from "@nestjs/common";
import { ApiOkResponse, ApiOperation, ApiTags } from "@nestjs/swagger";
import { SendNotificationUseCase } from "../application/use-cases/send-notification.use-case";
import { NotifyDto } from "./dtos/notify.dto";

@ApiTags("notifications")
@Controller("v1/notifications")
export class NotificationsController {
  constructor(private readonly sendNotification: SendNotificationUseCase) {}

  @Post()
  @HttpCode(HttpStatus.OK)
  @ApiOperation({ summary: "Send a Telegram notification for an incoming event" })
  @ApiOkResponse({ description: "Notification delivered to Telegram" })
  async notify(@Body() dto: NotifyDto) {
    return this.sendNotification.execute(dto);
  }
}
