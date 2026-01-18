/**
 * Task Controller
 *
 *
 * HTTP Status Codes:
 * - 200 OK: Successful GET, PATCH, DELETE
 * - 201 Created: Successful POST
 * - 400 Bad Request: Validation errors (handled by ValidationPipe)
 * - 401 Unauthorized: No/invalid JWT token (handled by AuthGuard)
 * - 403 Forbidden: Business rule violation (completed task edit/delete)
 * - 404 Not Found: Resource doesn't exist
 *
 * Authentication:
 * - @UseGuards(JwtAuthGuard) protects all routes in this controller
 * - @CurrentUser() decorator extracts the authenticated user from the request
 */

import {
    Controller,
    Get,
    Post,
    Patch,
    Delete,
    Body,
    Param,
    Query,
    HttpCode,
    HttpStatus,
    UseGuards,
} from '@nestjs/common';
import { TasksService } from './tasks.service';
import { CreateTaskDto, UpdateTaskDto, FilterTasksDto } from './dto';
import { Task } from './schemas/task.schema';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';
import { CurrentUser } from '../auth/decorators/current-user.decorator';
import type { UserDocument } from '../users/schemas/user.schema';

/**
 * @Controller('tasks')
 * Sets the base route path to /tasks
 * All methods in this class will be prefixed with /tasks
 *
 * @UseGuards(JwtAuthGuard)
 * Protects ALL routes in this controller - requires valid JWT token
 * Any request without a valid Bearer token will receive 401 Unauthorized
 */
@Controller('tasks')
@UseGuards(JwtAuthGuard) // Protect all task routes
export class TasksController {
    /**
     * Constructor injection - NestJS provides TasksService automatically
     */
    constructor(private readonly tasksService: TasksService) { }

    /**
     * Create a new task
     * POST /tasks
     *
     * @param createTaskDto - Request body, validated by ValidationPipe
     * @param user - Authenticated user from JWT (injected by @CurrentUser)
     * @returns Created task with HTTP 201
     * @CurrentUser() extracts the user set by JwtStrategy
     */
    @Post()
    @HttpCode(HttpStatus.CREATED)
    async create(
        @Body() createTaskDto: CreateTaskDto,
        @CurrentUser() user: UserDocument,
    ): Promise<Task> {
        return this.tasksService.create(createTaskDto, user._id.toString());
    }

    /**
     * Get all tasks (with optional status filter)
     * GET /tasks
     * GET /tasks?status=pending
     *
     * @param filterDto - Query parameters, validated by ValidationPipe
     * @param user - Authenticated user from JWT
     * @returns Array of user's tasks with HTTP 200
     *
     * @Query() is equivalent to req.query in Express
     * Tasks are automatically filtered to only return the current user's tasks
     */
    @Get()
    @HttpCode(HttpStatus.OK) // 200
    async findAll(
        @Query() filterDto: FilterTasksDto,
        @CurrentUser() user: UserDocument,
    ): Promise<Task[]> {
        return this.tasksService.findAll(user._id.toString(), filterDto);
    }

    /**
     * Get a single task by ID
     * GET /tasks/:id
     *
     * @param id - Task ID from URL parameter
     * @param user - Authenticated user from JWT
     * @returns Single task or 404 if not found
     *
     * @Param('id') is equivalent to req.params.id in Express
     */
    @Get(':id')
    @HttpCode(HttpStatus.OK)
    async findOne(
        @Param('id') id: string,
        @CurrentUser() user: UserDocument,
    ): Promise<Task> {
        return this.tasksService.findOne(id, user._id.toString());
    }

    /**
     * Update a task
     * PATCH /tasks/:id
     *
     * Using PATCH (not PUT) because:
     * - PATCH = Partial update (only send fields you want to change)
     * - PUT = Full replacement (must send ALL fields)
     *
     * @param id - Task ID from URL parameter
     * @param updateTaskDto - Partial task data to update
     * @param user - Authenticated user from JWT
     * @returns Updated task or 404/403 based on conditions
     *
     * Business Rule: Returns 403 Forbidden if task is completed
     */
    @Patch(':id')
    @HttpCode(HttpStatus.OK)
    async update(
        @Param('id') id: string,
        @Body() updateTaskDto: UpdateTaskDto,
        @CurrentUser() user: UserDocument,
    ): Promise<Task> {
        return this.tasksService.update(id, updateTaskDto, user._id.toString());
    }

    /**
     * Delete a task
     * DELETE /tasks/:id
     *
     * @param id - Task ID from URL parameter
     * @param user - Authenticated user from JWT
     * @returns Success message
     *
     * Business Rule: Returns 403 Forbidden if task is completed
     */
    @Delete(':id')
    @HttpCode(HttpStatus.OK)
    async remove(
        @Param('id') id: string,
        @CurrentUser() user: UserDocument,
    ): Promise<{ message: string }> {
        await this.tasksService.remove(id, user._id.toString());

        return { message: 'Task deleted successfully' };
    }
}
