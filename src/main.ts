import { NestFactory } from '@nestjs/core';
import { ValidationPipe } from '@nestjs/common';

import { AppModule } from './app.module';

async function bootstrap() {
  const app = await NestFactory.create(AppModule);
  app.useGlobalPipes(
    new ValidationPipe({
      whitelist: true,
      forbidNonWhitelisted: true,
      transform: true,
      transformOptions: {
        enableImplicitConversion: true,
      },
    }),
  );
  app.setGlobalPrefix('api');
  app.enableCors({
    origin: [
      'https://cevalua.com',
      'http://cevalua.com',
      'http://localhost:5173',
      'https://cev.docode.com.mx',
      'http://cev.docode.com.mx',
    ],
  });
  await app.listen(process.env.PORT || 3000);
}
bootstrap();