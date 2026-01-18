/**
 * Tasks Module
 *
 * Modules in NestJS Explained:
 * ----------------------------
 * In Express, you might organize code in folders, but there's no formal structure.
 * You'd manually wire up routes, middleware, and dependencies.
 *
 * In NestJS, Modules are the main organizational unit:
 * - Group related functionality together (controller, service, schema)
 * - Define what this module imports from other modules
 * - Export what other modules can use
 * - Encapsulate and organize the codebase
 *
 * Think of a Module like a mini-application with:
 * - imports: Dependencies from other modules (like npm packages)
 * - controllers: HTTP handlers (like Express routers)
 * - providers: Services and other injectable classes
 * - exports: What to share with other modules
 *
 * The @Module() decorator metadata tells NestJS how to assemble the application.
 */

import { Module } from '@nestjs/common';
import { MongooseModule } from '@nestjs/mongoose';
import { TasksController } from './tasks.controller';
import { TasksService } from './tasks.service';
import { Task, TaskSchema } from './schemas/task.schema';

@Module({
    /**
     * imports: Array of modules this module depends on
     *
     * MongooseModule.forFeature() registers the Task model with this module.
     * This is similar to importing a Mongoose model, but done declaratively.
     *
     * The model can then be injected into services using @InjectModel().
     */
    imports: [
        MongooseModule.forFeature([
            {
                name: Task.name, // 'Task' - the model name
                schema: TaskSchema, // The Mongoose schema
            },
        ]),
    ],

  
    controllers: [TasksController],

    /**
     * providers: Array of services and other providers
     *
     * Providers are classes that can be injected into other classes.
     * NestJS creates a single instance (singleton) and shares it.
     *
     * TasksService is a provider that:
     * - Gets the Task model injected via @InjectModel()
     * - Gets injected into TasksController via constructor
     */
    providers: [TasksService],

    /**
     * exports: Array of providers to share with other modules
     *
     * If another module imports TasksModule and needs to use TasksService,
     * we'd add TasksService to exports.
     *
     * Currently empty because no other module needs our service.
     */
    exports: [],
})
export class TasksModule { }
