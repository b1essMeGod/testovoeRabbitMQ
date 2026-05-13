import { Module } from "@nestjs/common";
import { ConfigModule } from "@nestjs/config";
import configuration from "./infrastructure/config/configuration";
import { HealthModule } from "./presentation/health.module";
import { ProcessingModule } from "./infrastructure/processing/processing.module";

@Module({
  imports: [
    ConfigModule.forRoot({
      isGlobal: true,
      load: [configuration],
    }),
    ProcessingModule,
    HealthModule,
  ],
})
export class AppModule {}
