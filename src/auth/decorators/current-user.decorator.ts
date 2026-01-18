/**
 * Current User Decorator
 *
 
 *
 * How createParamDecorator works:
 * - The callback receives (data, ctx) where:
 *   - data: Any argument passed to the decorator (e.g., @CurrentUser('email'))
 *   - ctx: ExecutionContext - access to request, response, etc.
 * - Whatever you return becomes the decorated parameter's value
 */

import { createParamDecorator, ExecutionContext } from '@nestjs/common';
import { UserDocument } from '../../users/schemas/user.schema';

export const CurrentUser = createParamDecorator(
    /**
     * @param data - Optional property name to extract (e.g., 'email', 'id')
     * @param ctx - Execution context to access the request
     * @returns The user object or a specific property
     *
     * Usage examples:
     * @CurrentUser() user: User    -> Returns full user object
     * @CurrentUser('email') email: string -> Returns just user.email
     */
    (data: keyof UserDocument | undefined, ctx: ExecutionContext) => {
        // Switch to HTTP context and get the request
        const request = ctx.switchToHttp().getRequest();

        // Get the user from request (set by JwtStrategy.validate())
        const user = request.user as UserDocument;

        // If a specific property was requested, return just that
        // Otherwise, return the full user object
        return data ? user?.[data] : user;
    },
);
