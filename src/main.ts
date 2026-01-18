/**
 * Application Entry Point
 *
 * This is where the NestJS application bootstraps.
 * Similar to Express's app.listen(), but with more configuration options.
 *
 * Key Setup:
 * 1. Create the NestJS application
 * 2. Configure global pipes (validation)
 * 3. Configure global filters (error handling)
 * 4. Start listening on the configured port
 */

import { NestFactory } from '@nestjs/core';
import { ValidationPipe, Logger } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { AppModule } from './app.module';
import { AllExceptionsFilter } from './common/filters';

async function bootstrap() {
  // Create a logger for startup messages
  const logger = new Logger('Bootstrap');

  // Create the NestJS application
  // This is like: const app = express();
  const app = await NestFactory.create(AppModule);

  // Get the ConfigService to access environment variables
  const configService = app.get(ConfigService);

  /**
   * Global Validation Pipe
   *
   * In Express, you'd add validation middleware manually:
   *   app.use(express.json());
   *   app.post('/tasks', validateBody(schema), createTask);
   *
   * In NestJS, the ValidationPipe handles all validation automatically
   * based on DTO decorators (class-validator).
   *
   * Options explained:
   * - whitelist: true
   *   Automatically strip properties that don't have decorators in the DTO.
   *   This prevents attackers from injecting extra fields.
   *   Example: { title: "Task", maliciousField: "hack" } → { title: "Task" }
   *
   * - forbidNonWhitelisted: true
   *   Instead of silently stripping unknown properties, throw an error.
   *   This helps catch client bugs early.
   *
   * - transform: true
   *   Automatically transform plain objects into DTO class instances.
   *   Also converts strings to numbers/booleans based on TypeScript types.
   *   Example: Query param "?page=1" becomes number 1
   *
   * - transformOptions.enableImplicitConversion: true
   *   Enables automatic type conversion based on TypeScript types.
   */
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

  /**
   * Global Exception Filter
   *
   * Catches all unhandled exceptions and returns a consistent JSON response.
   * In production, this prevents stack traces from leaking to clients.
   */
  app.useGlobalFilters(new AllExceptionsFilter());

  /**
   * Enable CORS
   *
   * Cross-Origin Resource Sharing allows frontends on different domains
   * to call this API. Configure appropriately for production.
   */
  app.enableCors({
    origin: true, // In production, specify allowed origins
    methods: 'GET,HEAD,PUT,PATCH,POST,DELETE',
    credentials: true,
  });

  /**
   * Global Prefix (Optional)
   *
   * Uncomment to add a prefix to all routes:
   * /tasks becomes /api/tasks
   */
  // app.setGlobalPrefix('api');

  // Get port from environment or default to 3000
  const port = configService.get<number>('PORT') || 3000;

  // Start the server
  await app.listen(port);

  logger.log(`🚀 Application is running on: http://localhost:${port}`);
  logger.log(`📝 Task endpoints: http://localhost:${port}/tasks`);
}

bootstrap();
