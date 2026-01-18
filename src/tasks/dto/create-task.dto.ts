/**
 * Create Task DTO (Data Transfer Object)
 *
 * DTOs Explained:
 * ---------------
 * In Express, you'd typically validate request bodies using middleware like:
 *   app.post('/tasks', validateBody(taskSchema), createTask);
 *
 * In NestJS, DTOs serve three purposes:
 * 1. TYPE DEFINITION - Define the shape of incoming data (TypeScript)
 * 2. VALIDATION - Use class-validator decorators to validate data automatically
 * 3. TRANSFORMATION - Use class-transformer to convert plain objects to class instances
 *
 * The ValidationPipe (configured globally in main.ts) automatically:
 * - Validates incoming data against these decorators
 * - Returns 400 Bad Request with detailed error messages if validation fails
 * - Strips unknown properties if configured with whitelist: true
 *
 * Key Decorators from class-validator:
 * - @IsString() - Value must be a string
 * - @IsNotEmpty() - Value cannot be empty (null, undefined, or '')
 * - @IsOptional() - Field is not required; if present, other validators apply
 * - @IsEnum() - Value must be one of the enum values
 * - @IsDateString() - Value must be a valid ISO 8601 date string
 */

import {
    IsString,
    IsNotEmpty,
    IsOptional,
    IsEnum,
    IsDateString,
    MaxLength,
    MinLength,
} from 'class-validator';
import { TaskStatus } from '../schemas/task.schema';

export class CreateTaskDto {
    /**
     * Task title - Required
     * Must be a non-empty string between 1-200 characters
     */
    @IsString({ message: 'Title must be a string' })
    @IsNotEmpty({ message: 'Title is required' })
    @MinLength(1, { message: 'Title must be at least 1 character' })
    @MaxLength(200, { message: 'Title cannot exceed 200 characters' })
    title: string;

    /**
     * Task description - Optional
     * If provided, must be a string with max 1000 characters
     */
    @IsOptional()
    @IsString({ message: 'Description must be a string' })
    @MaxLength(1000, { message: 'Description cannot exceed 1000 characters' })
    description?: string;

    /**
     * Task status - Optional (defaults to 'pending' in schema)
     * Must be one of: pending, in_progress, completed
     *
     * Note: We could omit this for creation (always start as pending),
     * but including it gives flexibility for bulk imports, etc.
     */
    @IsOptional()
    @IsEnum(TaskStatus, {
        message: 'Status must be one of: pending, in_progress, completed',
    })
    status?: TaskStatus;

    /**
     * Due date - Optional
     * Must be a valid ISO 8601 date string (e.g., "2024-12-31" or "2024-12-31T23:59:59Z")
     *
     * Using @IsDateString() instead of @IsDate() because:
     * - JSON doesn't have a native Date type
     * - Clients send dates as strings
     * - The transformation happens after validation
     */
    @IsOptional()
    @IsDateString({}, { message: 'Due date must be a valid ISO 8601 date string' })
    dueDate?: string;
}
