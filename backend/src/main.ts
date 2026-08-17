import { NestFactory } from '@nestjs/core';
import { NestExpressApplication } from '@nestjs/platform-express';
import { existsSync, mkdirSync } from 'fs';
import { join } from 'path';
import { AppModule } from './app.module';
import { AllExceptionsFilter } from './common/http-exception.filter';
import { validationPipe } from './common/validation.pipe';

async function bootstrap() {
  const uploadDir = join(process.cwd(), process.env.UPLOAD_DIR || './uploads');
  if (!existsSync(uploadDir)) mkdirSync(uploadDir, { recursive: true });

  const app = await NestFactory.create<NestExpressApplication>(AppModule);

  app.setGlobalPrefix('api');
  app.useGlobalPipes(validationPipe);
  app.useGlobalFilters(new AllExceptionsFilter());
  app.enableCors({
    origin: (process.env.CORS_ORIGIN || 'http://localhost:3000').split(','),
    credentials: true,
  });
  app.useStaticAssets(uploadDir, { prefix: '/uploads/' });

  const port = process.env.PORT || 4000;
  await app.listen(port);
  console.log(`API ready on http://localhost:${port}/api`);
}
bootstrap();
