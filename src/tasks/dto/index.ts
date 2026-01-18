/**
 * DTO Barrel Export
 *
 * This index file re-exports all DTOs from a single location.
 * This is a common pattern for cleaner imports:
 *
 * Instead of:
 *   import { CreateTaskDto } from './dto/create-task.dto';
 *   import { UpdateTaskDto } from './dto/update-task.dto';
 *   import { FilterTasksDto } from './dto/filter-tasks.dto';
 *
 * You can write:
 *   import { CreateTaskDto, UpdateTaskDto, FilterTasksDto } from './dto';
 */

export * from './create-task.dto';
export * from './update-task.dto';
export * from './filter-tasks.dto';
