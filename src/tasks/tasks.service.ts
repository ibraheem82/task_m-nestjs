/**
 * Task Service
 *
 * Services in NestJS Explained:
 * -----------------------------
 * In Express, business logic is often mixed into route handlers:
 *   router.post('/tasks', async (req, res) => {
 *     const task = new Task({ ...req.body, userId: req.user.id });
 *     await task.save();
 *     res.status(201).json(task);
 *   });
 *
 * In NestJS, we follow the Service pattern (from Angular):
 * - Services contain business logic and data access
 * - Controllers handle HTTP concerns (routes, status codes, response format)
 * - This separation makes code more testable and maintainable
 *
 * Key Concepts:
 * - @Injectable() - Marks the class for dependency injection (DI)
 * - Constructor injection - NestJS automatically provides dependencies
 * - @InjectModel() - Injects the Mongoose model for a specific schema
 *
 * Dependency Injection Explained:
 * Instead of: const taskModel = require('./task.model');
 * We declare: constructor(@InjectModel(Task.name) private taskModel: Model<TaskDocument>)
 * NestJS automatically provides the correct instance when creating the service.
 * This makes testing easy - you can inject mock models for unit tests.
 */

import {
    Injectable,
    NotFoundException,
    ForbiddenException,
} from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model, Types } from 'mongoose';
import { Task, TaskDocument, TaskStatus } from './schemas/task.schema';
import { CreateTaskDto, UpdateTaskDto, FilterTasksDto } from './dto';

@Injectable()
export class TasksService {
    /** 
     * Constructor with Dependency Injection
     *
     * @InjectModel(Task.name) tells NestJS to inject the Mongoose model
     * for the 'Task' schema. The 'private' keyword automatically creates
     * a class property.
     *
     * Express equivalent (without DI):
     *   const Task = mongoose.model('Task');
     */
    constructor(
        @InjectModel(Task.name) private taskModel: Model<TaskDocument>,
    ) { }

    /**
     * Create a new task
     *
     * @param createTaskDto - Validated task data from request body
     * @param userId - ID of the authenticated user (from JWT)
     * @returns The created task document
     *
     * In Express you'd do:
     *   const task = new Task({ ...req.body, userId: req.user.id });
     *   await task.save();
     */
    async create(createTaskDto: CreateTaskDto, userId: string): Promise<Task> {
        const task = new this.taskModel({
            ...createTaskDto,
            userId: new Types.ObjectId(userId),
        });
        return task.save();
    }

    /**
     * Find all tasks for a user with optional status filter
     *
     * @param userId - ID of the authenticated user
     * @param filterDto - Optional filters (currently just status)
     * @returns Array of tasks matching the criteria
     *
     * Important: Tasks are always filtered by userId to ensure
     * users can only see their own tasks (data isolation).
     */
    async findAll(userId: string, filterDto: FilterTasksDto): Promise<Task[]> {
        // Build query filter - always include userId for security
        const filter: Record<string, unknown> = {
            userId: new Types.ObjectId(userId),
        };

        // Add status filter if provided
        if (filterDto.status) {
            filter.status = filterDto.status;
        }

        // Find and return tasks, sorted by creation date (newest first)
        return this.taskModel.find(filter).sort({ createdAt: -1 }).exec();
    }

    /**
     * Find a single task by ID
     *
     * @param id - Task ID from URL parameter
     * @param userId - ID of the authenticated user
     * @returns The task document
     * @throws NotFoundException if task doesn't exist or belongs to another user
     *
     * Security Note: We check both _id AND userId to prevent users
     * from accessing other users' tasks by guessing IDs.
     */
    async findOne(id: string, userId: string): Promise<Task> {
        // Validate ObjectId format to avoid Mongoose CastError
        if (!Types.ObjectId.isValid(id)) {
            throw new NotFoundException(`Task with ID "${id}" not found`);
        }

        const task = await this.taskModel
            .findOne({
                _id: new Types.ObjectId(id),
                userId: new Types.ObjectId(userId),
            })
            .exec();

        if (!task) {
            throw new NotFoundException(`Task with ID "${id}" not found`);
        }

        return task;
    }

    /**
     * Update a task
     *
     * @param id - Task ID from URL parameter
     * @param updateTaskDto - Validated partial task data
     * @param userId - ID of the authenticated user
     * @returns The updated task document
     * @throws NotFoundException if task doesn't exist
     * @throws ForbiddenException if task is completed (business rule)
     *
     * Business Rule: Completed tasks cannot be edited.
     * This is enforced at the service layer for centralized control.
     */
    async update(
        id: string,
        updateTaskDto: UpdateTaskDto,
        userId: string,
    ): Promise<Task> {
        // First, find the task (also validates ownership)
        const existingTask = await this.findOne(id, userId);

        // Business Rule: Completed tasks cannot be edited
        if (existingTask.status === TaskStatus.COMPLETED) {
            throw new ForbiddenException(
                'Completed tasks cannot be edited. Create a new task instead.',
            );
        }

        // Update the task
        // findOneAndUpdate with { new: true } returns the updated document
        const updatedTask = await this.taskModel
            .findOneAndUpdate(
                {
                    _id: new Types.ObjectId(id),
                    userId: new Types.ObjectId(userId),
                },
                { $set: updateTaskDto },
                { new: true }, // Return the updated document, not the original
            )
            .exec();

        // This shouldn't happen if findOne succeeded, but TypeScript wants us to check
        if (!updatedTask) {
            throw new NotFoundException(`Task with ID "${id}" not found`);
        }

        return updatedTask;
    }

    /**
     * Delete a task
     *
     * @param id - Task ID from URL parameter
     * @param userId - ID of the authenticated user
     * @throws NotFoundException if task doesn't exist
     * @throws ForbiddenException if task is completed (business rule)
     *
     * Business Rule: Completed tasks cannot be deleted.
     * If you need to remove completed tasks, consider a soft-delete approach
     * or admin-only deletion.
     */
    async remove(id: string, userId: string): Promise<void> {
        // First, find the task (validates existence and ownership)
        const existingTask = await this.findOne(id, userId);

        // Business Rule: Completed tasks cannot be deleted
        if (existingTask.status === TaskStatus.COMPLETED) {
            throw new ForbiddenException(
                'Completed tasks cannot be deleted. They are kept for record-keeping.',
            );
        }

        // Delete the task
        await this.taskModel
            .deleteOne({
                _id: new Types.ObjectId(id),
                userId: new Types.ObjectId(userId),
            })
            .exec();
    }
}
