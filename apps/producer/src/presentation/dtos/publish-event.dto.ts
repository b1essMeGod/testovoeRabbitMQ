import { ApiProperty, ApiPropertyOptional } from "@nestjs/swagger";
import { IsISO8601, IsObject, IsOptional, IsString, IsUUID } from "class-validator";

export class PublishEventDto {
  @ApiPropertyOptional({
    description: "Idempotent event id; generated if omitted",
    format: "uuid",
  })
  @IsOptional()
  @IsUUID()
  eventId?: string;

  @ApiProperty({ example: "order.created" })
  @IsString()
  type!: string;

  @ApiProperty({ example: { orderId: "123" } })
  @IsObject()
  payload!: Record<string, unknown>;

  @ApiPropertyOptional({ description: "ISO-8601 timestamp; defaults to now" })
  @IsOptional()
  @IsISO8601()
  occurredAt?: string;
}
