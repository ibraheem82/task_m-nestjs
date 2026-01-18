/**
 * Filter Tasks DTO
 *
 * Query Parameter Validation:
 * ---------------------------
 * In Express, query parameters are typically strings and require manual parsing:
 *   const { status } = req.query; // Always a string or undefined
 *   if (status && !['pending', 'in_progress', 'completed'].includes(status)) {
 *     return res.status(400).json({ error: 'Invalid status' });
 *   }
 *
 * In NestJS, DTOs can validate query parameters the same way as request bodies.
 * The ValidationPipe transforms and validates query params automatically.
 *
 * Usage in controller:
 *   @Get()
 *   findAll(@Query() filterDto: FilterTasksDto) { ... }
 */

import { IsOptional, IsEnum } from 'class-validator';
import { TaskStatus } from '../schemas/task.schema';

export class FilterTasksDto {
    /**
     * Filter by task status - Optional query parameter
     *
     * Example API calls:
     * - GET /tasks                     -> Returns all tasks
     * - GET /tasks?status=pending      -> Returns only pending tasks
     * - GET /tasks?status=in_progress  -> Returns only in-progress tasks
     * - GET /tasks?status=completed    -> Returns only completed tasks
     * - GET /tasks?status=invalid      -> Returns 400 Bad Request
     */
    @IsOptional()
    @IsEnum(TaskStatus, {
        message: 'Status must be one of: pending, in_progress, completed',
    })
    status?: TaskStatus;
}
