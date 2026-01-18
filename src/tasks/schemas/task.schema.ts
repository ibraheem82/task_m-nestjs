/**
 * Task Schema Definition
 */

import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { Document, Types } from 'mongoose';

/**
 * TaskStatus Enum
 * Defines the allowed status values for a task.
 * Using a TypeScript enum ensures type safety throughout the application.
 */
export enum TaskStatus {
  PENDING = 'pending',
  IN_PROGRESS = 'in_progress',
  COMPLETED = 'completed',
}

/**
 * TaskDocument type combines our Task class with Mongoose Document properties.
 * This gives us access to both:
 * - Our custom fields (title, description, etc.)
 * - Mongoose document methods (_id, save(), etc.)
 */
export type TaskDocument = Task & Document;

@Schema({
  // Automatically add createdAt and updatedAt timestamps
  timestamps: true,
  // Transform JSON output to be cleaner
  toJSON: {
    // Converts MongoDB's ObjectId to string
    transform: (doc, ret: any) => {
      ret.id = ret._id.toString();
      delete ret._id;
      delete ret.__v;
      return ret;
    },
  },
})
export class Task {
  
  @Prop({ required: true, trim: true })
  title: string;

  @Prop({ trim: true })
  description?: string;

  /**
   * Task status - Enum with default value
   * Using enum: TaskStatus ensures only valid values are stored
   * Default is 'pending' for new tasks
   */
  @Prop({
    type: String,
    enum: TaskStatus,
    default: TaskStatus.PENDING,
  })
  status: TaskStatus;


  @Prop()
  dueDate?: Date;


  @Prop({ type: Types.ObjectId, ref: 'User', required: true })
  userId: Types.ObjectId;
}

export const TaskSchema = SchemaFactory.createForClass(Task);
