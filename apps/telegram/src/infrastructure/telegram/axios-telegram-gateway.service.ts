import { Injectable, Logger } from "@nestjs/common";
import { ConfigService } from "@nestjs/config";
import axios, { AxiosError } from "axios";
import type { TelegramGatewayPort } from "../../application/ports/telegram-gateway.port";

function sleep(ms: number): Promise<void> {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

@Injectable()
export class AxiosTelegramGatewayService implements TelegramGatewayPort {
  private readonly logger = new Logger(AxiosTelegramGatewayService.name);

  constructor(private readonly config: ConfigService) {}

  async sendMessage(input: {
    chatId: string;
    text: string;
    parseMode?: string;
  }): Promise<void> {
    const token = this.config.getOrThrow<string>("telegram.botToken");
    const base = this.config.getOrThrow<string>("telegram.apiBaseUrl");
    const maxRetries = this.config.getOrThrow<number>("telegram.maxRetries");
    const baseDelayMs = this.config.getOrThrow<number>("telegram.baseDelayMs");

    const url = `${base}/bot${token}/sendMessage`;

    let attempt = 0;
    while (attempt < maxRetries) {
      try {
        await axios.post(
          url,
          {
            chat_id: input.chatId,
            text: input.text,
            parse_mode: input.parseMode,
            disable_web_page_preview: true,
          },
          { timeout: 15_000 },
        );
        this.logger.log(`Telegram message delivered to chat ${input.chatId}`);
        return;
      } catch (err) {
        attempt += 1;
        const axiosErr = err as AxiosError;
        const status = axiosErr.response?.status;
        const retryable =
          !status ||
          status >= 500 ||
          status === 429 ||
          axiosErr.code === "ECONNABORTED";

        const msg = err instanceof Error ? err.message : String(err);
        if (!retryable || attempt >= maxRetries) {
          this.logger.error(
            `Telegram send failed after ${attempt} attempts: ${msg}`,
          );
          throw err;
        }

        const delay = baseDelayMs * 2 ** (attempt - 1);
        this.logger.warn(
          `Telegram send attempt ${attempt}/${maxRetries} failed (${msg}), retry in ${delay}ms`,
        );
        await sleep(delay);
      }
    }
  }
}
