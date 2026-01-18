/**
 * User Schema Definition
 *
 * This schema stores user credentials for authentication.
 * In a real-world app, you might add more fields (name, profile, etc.),
 * but for this task management API, we keep it minimal.
 *
 * Security Notes:
 * - Passwords are NEVER stored in plain text
 * - We hash passwords using bcrypt before saving
 * - The password field is excluded from JSON responses
 */

import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { Document } from 'mongoose';

export type UserDocument = User & Document;

@Schema({
    timestamps: true,
    toJSON: {
        transform: (doc, ret: any) => {
            ret.id = ret._id.toString();
            delete ret._id;
            delete ret.__v;
            delete ret.password; 
            return ret;
        },
    },
})
export class User {
    /**
     * User email - Required and unique
     * Used as the login identifier
     */
    @Prop({
        required: true,
        unique: true,
        lowercase: true, // Always store emails in lowercase
        trim: true,
    })
    email: string;

    /**
     * Password hash - Required
     * Stored as a bcrypt hash, NEVER plain text
     *
     * Note: The select: false option would hide this in queries,
     * but we handle it in the toJSON transform instead for more control.
     */
    @Prop({ required: true })
    password: string;
}

export const UserSchema = SchemaFactory.createForClass(User);
