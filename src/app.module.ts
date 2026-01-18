/**
 * App Module - The Root Module
 *
 * This is the entry point module that orchestrates the entire application.
 * Every NestJS application has exactly one root module.
 *
 * In Express terms:
 * -----------------
 * This is like your main app.js file where you:
 *   mongoose.connect(process.env.MONGODB_URI);
 *   app.use('/tasks', tasksRouter);
 *   app.use('/auth', authRouter);
 *
 * In NestJS, all this configuration is done declaratively via decorators.
 *
 * Module Organization:
 * - ConfigModule: Loads environment variables (like dotenv)
 * - MongooseModule: Connects to MongoDB (like mongoose.connect())
 * - TasksModule: Handles all /tasks routes and business logic
 * - AuthModule: (Coming next) Handles authentication
 */

import { Module } from '@nestjs/common';
import { ConfigModule, ConfigService } from '@nestjs/config';
import { MongooseModule } from '@nestjs/mongoose';
import { TasksModule } from './tasks/tasks.module';
import { AuthModule } from './auth/auth.module';

@Module({
  imports: [
    ConfigModule.forRoot({
      isGlobal: true, // Available throughout the app without re-importing
      envFilePath: '.env',}),

    /**
     * MongooseModule.forRootAsync()
     *
     * Connects to MongoDB using configuration from ConfigService.
     * We use forRootAsync (instead of forRoot) because we need to:
     * 1. Wait for ConfigModule to load
     * 2. Inject ConfigService to get the connection string
    
     */
    MongooseModule.forRootAsync({
      imports: [ConfigModule], // Ensure ConfigModule is available
      inject: [ConfigService], // Inject ConfigService into useFactory
      useFactory: async (configService: ConfigService) => ({
        uri: configService.get<string>('MONGODB_URI'),
      }),
    }),

    /**
     * Import feature modules
     *
     * Each feature module handles a specific domain:
     * - AuthModule: User authentication (register, login, JWT)
     * - TasksModule: All task-related functionality
     */
    AuthModule,
    TasksModule,
  ],
  controllers: [],
  providers: [],
})
export class AppModule { }

