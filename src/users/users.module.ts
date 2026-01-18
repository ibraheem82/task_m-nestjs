/**
 * Users Module
 *
 * This module manages user data storage.
 * It's separate from AuthModule to follow single responsibility:
 * - UsersModule: Data access (CRUD for users)
 * - AuthModule: Authentication logic (login, register, JWT)
 *
 * This separation allows:
 * 1. Reusing user data access in other modules
 * 2. Cleaner testing
 * 3. Better organization as the app grows
 */

import { Module } from '@nestjs/common';
import { MongooseModule } from '@nestjs/mongoose';
import { User, UserSchema } from './schemas/user.schema';

@Module({
    imports: [
        MongooseModule.forFeature([
            {
                name: User.name,
                schema: UserSchema,
            },
        ]),
    ],
    // Export MongooseModule so AuthModule can use the User model
    exports: [MongooseModule],
})
export class UsersModule { }
