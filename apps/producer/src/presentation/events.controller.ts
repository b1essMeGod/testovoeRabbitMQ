import {
  Body,
  Controller,
  HttpCode,
  HttpStatus,
  Post,
} from "@nestjs/common";
import { ApiCreatedResponse, ApiOperation, ApiTags } from "@nestjs/swagger";
import type { AppEvent } from "@repo/contracts";
import { PublishEventUseCase } from "../application/use-cases/publish-event.use-case";
import { PublishEventDto } from "./dtos/publish-event.dto";

@ApiTags("events")
@Controller("v1/events")
export class EventsController {
  constructor(private readonly publishEvent: PublishEventUseCase) {}

  @Post()
  @HttpCode(HttpStatus.CREATED)
  @ApiOperation({ summary: "Publish event to RabbitMQ (confirmed publish)" })
  @ApiCreatedResponse({ description: "Event accepted and sent to broker" })
  async create(@Body() dto: PublishEventDto): Promise<AppEvent> {
    return this.publishEvent.execute(dto);
  }
}
