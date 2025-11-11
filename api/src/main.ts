import { ValidationPipe } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { NestFactory } from '@nestjs/core';
import { AppModule } from './app.module';

async function bootstrap() {
  const app = await NestFactory.create(AppModule);
  app.enableCors();
  app.useGlobalPipes(
    new ValidationPipe({
      transform: true,
      whitelist: true,
      forbidNonWhitelisted: true,
    }),
  );

  const configService = app.get(ConfigService);
  const port = configService.get<number>('API_PORT') ?? configService.get<number>('PORT') ?? 5001;

  await app.listen(port);
  const url = await app.getUrl();
  console.log(`[youtube-extractor] API listening on ${url}`);
}

bootstrap();
