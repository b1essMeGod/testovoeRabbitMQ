import { Injectable, OnModuleDestroy } from "@nestjs/common";
import { ConfigService } from "@nestjs/config";
import Redis from "ioredis";
import type { IdempotencyStorePort } from "../../application/ports/idempotency-store.port";

@Injectable()
export class RedisIdempotencyStoreService
  implements IdempotencyStorePort, OnModuleDestroy
{
  private readonly redis: Redis;

  constructor(private readonly config: ConfigService) {
    this.redis = new Redis(this.config.getOrThrow<string>("redis.url"));
  }

  async onModuleDestroy(): Promise<void> {
    await this.redis.quit();
  }

  private key(eventId: string): string {
    return `processed:event:${eventId}`;
  }

  async isProcessed(eventId: string): Promise<boolean> {
    const v = await this.redis.get(this.key(eventId));
    return v === "1";
  }

  async markProcessed(eventId: string, ttlSec: number): Promise<void> {
    await this.redis.set(this.key(eventId), "1", "EX", ttlSec);
  }
}
