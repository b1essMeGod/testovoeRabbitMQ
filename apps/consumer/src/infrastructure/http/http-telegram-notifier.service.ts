import { Injectable, Logger } from "@nestjs/common";
import { ConfigService } from "@nestjs/config";
import axios, { AxiosError } from "axios";
import type { TelegramNotifierPort } from "../../application/ports/telegram-notifier.port";

function sleep(ms: number): Promise<void> {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

@Injectable()
export class HttpTelegramNotifierService implements TelegramNotifierPort {
  private readonly logger = new Logger(HttpTelegramNotifierService.name);

  constructor(private readonly config: ConfigService) {}

  async notify(input: { eventId: string; message: string }): Promise<void> {
    const baseUrl = this.config.getOrThrow<string>("telegramService.baseUrl").replace(/\/$/, "");
    const maxRetries = this.config.getOrThrow<number>("telegramService.maxRetries");
    const baseDelayMs = this.config.getOrThrow<number>("telegramService.baseDelayMs");

    const url = `${baseUrl}/api/v1/notifications`;

    let attempt = 0;
    while (attempt < maxRetries) {
      try {
        await axios.post(
          url,
          {
            eventId: input.eventId,
            message: input.message,
          },
          { timeout: 15_000 },
        );
        this.logger.log(`Forwarded event ${input.eventId} to telegram-service`);
        return;
      } catch (err) {
        attempt += 1;
        const axiosErr = err as AxiosError;
        const status = axiosErr.response?.status;
        const retryable =
          !status || status >= 500 || status === 429 || axiosErr.code === "ECONNABORTED";

        const msg = err instanceof Error ? err.message : String(err);
        if (!retryable || attempt >= maxRetries) {
          this.logger.error(
            `Notify HTTP failed for ${input.eventId} after ${attempt} attempts: ${msg}`,
          );
          throw err;
        }

        const delay = baseDelayMs * 2 ** (attempt - 1);
        this.logger.warn(
          `Notify attempt ${attempt}/${maxRetries} failed (${msg}), retry in ${delay}ms`,
        );
        await sleep(delay);
      }
    }
  }
}
