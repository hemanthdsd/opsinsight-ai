/**
 * OpsInsight AI — API Entry Point
 *
 * Bootstraps NestJS with Swagger, CORS, validation, and structured logging.
 */

import { NestFactory } from '@nestjs/core';
import { ValidationPipe, Logger } from '@nestjs/common';
import { SwaggerModule, DocumentBuilder } from '@nestjs/swagger';
import { AppModule } from './app.module';

async function bootstrap(): Promise<void> {
  const logger = new Logger('Bootstrap');
  const app = await NestFactory.create(AppModule, {
    logger: ['error', 'warn', 'log', 'debug', 'verbose'],
  });

  // Global prefix
  app.setGlobalPrefix('api');

  // CORS
  const corsOrigin = process.env['CORS_ORIGIN'] || 'http://localhost:4200';
  app.enableCors({
    origin: corsOrigin,
    credentials: true,
  });

  // Validation pipe for all incoming requests
  app.useGlobalPipes(
    new ValidationPipe({
      whitelist: true,
      forbidNonWhitelisted: true,
      transform: true,
    }),
  );

  // Swagger/OpenAPI documentation
  const config = new DocumentBuilder()
    .setTitle('OpsInsight AI API')
    .setDescription(
      'AI-Assisted Manufacturing Deviation and Yield Intelligence Platform. ' +
      'Independent portfolio prototype. Not affiliated with, commissioned by, or endorsed by Stryker. ' +
      'Synthetic data only. Not for production or regulated decision-making.',
    )
    .setVersion('0.1.0')
    .addTag('health', 'System health and status')
    .addTag('dashboard', 'Executive and performance dashboard data')
    .addTag('deviations', 'Deviation management and investigation')
    .addTag('investigations', 'AI-assisted investigation workflow')
    .addTag('reviews', 'Human review and approval')
    .addTag('audit', 'Audit trail and governance')
    .addTag('use-cases', 'AI use-case portfolio')
    .addTag('business-case', 'ROI calculator')
    .build();

  const document = SwaggerModule.createDocument(app, config);
  SwaggerModule.setup('api/docs', app, document);

  const port = process.env['API_PORT'] || 3000;
  await app.listen(port);
  logger.log(`OpsInsight AI API running on port ${port}`);
  logger.log(`Swagger docs at http://localhost:${port}/api/docs`);
  logger.log(`Demo mode: ${process.env['DEMO_MODE'] === 'true' ? 'ENABLED' : 'DISABLED'}`);
  logger.log(`AI provider: ${process.env['AI_PROVIDER'] || 'demo_fallback'}`);
}

bootstrap();
