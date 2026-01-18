/**
 * Update Task DTO
 *
 * PartialType Explained:
 * ----------------------
 * In Express, you'd typically have separate validation schemas for create vs update,
 * often with lots of duplication.
 *
 * NestJS provides utility types from @nestjs/mapped-types:
 * - PartialType(CreateTaskDto) - Makes ALL fields optional (for PATCH requests)
 * - PickType(CreateTaskDto, ['title']) - Pick only specific fields
 * - OmitType(CreateTaskDto, ['status']) - Exclude specific fields
 * - IntersectionType(A, B) - Combine two DTOs
 *
 * By extending PartialType(CreateTaskDto), UpdateTaskDto:
 * 1. Inherits all fields from CreateTaskDto
 * 2. Makes them all optional (for partial updates)
 * 3. Keeps all the validation decorators
 *
 * This means a PATCH request can send just { title: "New Title" }
 * without needing to send all other fields.
 */

import { PartialType } from '@nestjs/mapped-types';
import { CreateTaskDto } from './create-task.dto';

/**
 * UpdateTaskDto extends PartialType(CreateTaskDto)
 *
 * This automatically makes all fields from CreateTaskDto optional:
 * - title?: string (was required, now optional)
 * - description?: string (was optional, still optional)
 * - status?: TaskStatus (was optional, still optional)
 * - dueDate?: string (was optional, still optional)
 *
 * All validation rules still apply when fields are provided.
 */
export class UpdateTaskDto extends PartialType(CreateTaskDto) { }
