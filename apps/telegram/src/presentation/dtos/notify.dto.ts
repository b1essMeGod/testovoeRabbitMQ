import { ApiProperty, ApiPropertyOptional } from "@nestjs/swagger";
import { IsOptional, IsString, IsUUID, MinLength } from "class-validator";

export class NotifyDto {
  @ApiProperty({ format: "uuid" })
  @IsUUID()
  eventId!: string;

  @ApiProperty({ example: "Order 123 was paid" })
  @IsString()
  @MinLength(1)
  message!: string;

  @ApiPropertyOptional({ example: "Markdown" })
  @IsOptional()
  @IsString()
  parseMode?: string;

  @ApiPropertyOptional({
    description: "Overrides TELEGRAM_DEFAULT_CHAT_ID when set",
  })
  @IsOptional()
  @IsString()
  chatId?: string;
}
