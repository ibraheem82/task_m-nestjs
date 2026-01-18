/**
 * JWT Auth Guard
 *
 * Guards in NestJS Explained:
 * ---------------------------
 * In Express, you'd use middleware to protect routes:
 *   router.get('/tasks', authMiddleware, getTasks);
 *
 *   function authMiddleware(req, res, next) {
 *     try {
 *       const token = req.headers.authorization?.split(' ')[1];
 *       const decoded = jwt.verify(token, secret);
 *       req.user = decoded;
 *       next();
 *     } catch (err) {
 *       res.status(401).json({ message: 'Unauthorized' });
 *     }
 *   }
 *
 * In NestJS, Guards are a more declarative approach:
 * - They implement the CanActivate interface
 * - They return true (allow) or false (deny)
 * - They can be applied at controller, method, or global level
 *
 * The AuthGuard from @nestjs/passport:
 * - Wraps Passport authentication
 * - Automatically handles token extraction, validation, and error responses
 * - The string 'jwt' refers to the strategy name (default for JwtStrategy)
 *
 * Usage in controllers:
 * @UseGuards(JwtAuthGuard)
 * @Get()
 * findAll() { ... }
 */

import { Injectable } from '@nestjs/common';
import { AuthGuard } from '@nestjs/passport';

/**
 * JwtAuthGuard
 *
 * A simple guard that extends Passport's AuthGuard.
 * The 'jwt' string matches our JwtStrategy (the default name).
 *
 * Why create a custom class instead of using AuthGuard('jwt') directly?
 * 1. Cleaner code - @UseGuards(JwtAuthGuard) vs @UseGuards(AuthGuard('jwt'))
 * 2. Extensibility - Can override handleRequest() for custom error messages
 * 3. Type safety - Better TypeScript support
 *
 * You can extend this to customize behavior:
 * - handleRequest() - Customize what happens after validation
 * - canActivate() - Add additional checks
 */
@Injectable()
export class JwtAuthGuard extends AuthGuard('jwt') { }
