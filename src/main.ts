import 'dotenv/config';
import { NestFactory } from '@nestjs/core';
import { AppModule } from './app.module';

async function bootstrap() {
  const app = await NestFactory.create(AppModule);

  app.enableCors({
    origin: true,
    credentials: true,
  });

  const port = process.env.PORT ?? 3000;

  // Important: 0.0.0.0 allows other devices to access this backend
  await app.listen(port, '0.0.0.0');

  console.log(`Backend running at http://0.0.0.0:${port}`);
  console.log('DATABASE_URL:', process.env.DATABASE_URL);
}

bootstrap();