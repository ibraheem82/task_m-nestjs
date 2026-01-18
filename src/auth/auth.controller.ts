/**
 * Auth Controller
 *
 * Handles authentication HTTP endpoints:
 * - POST /auth/register - Create new user account
 * - POST /auth/login - Login and get JWT token
 * - GET /auth/me - Get current user profile (protected)
 */

import {
    Controller,
    Post,
    Get,
    Body,
    HttpCode,
    HttpStatus,
    UseGuards,
} from '@nestjs/common';
import { AuthService, AuthResponse } from './auth.service';
import { RegisterDto, LoginDto } from './dto';
import { JwtAuthGuard } from './guards/jwt-auth.guard';
import { CurrentUser } from './decorators/current-user.decorator';
import type { UserDocument } from '../users/schemas/user.schema';

@Controller('auth')
export class AuthController {
    constructor(private readonly authService: AuthService) { }

    /**
     * Register a new user
     * POST /auth/register
     *
     * @param registerDto - Email and password
     * @returns Created user and JWT token
     *
     * Response codes:
     * - 201 Created: Success
     * - 400 Bad Request: Validation errors
     * - 409 Conflict: Email already exists
     */
    @Post('register')
    @HttpCode(HttpStatus.CREATED)
    async register(@Body() registerDto: RegisterDto): Promise<AuthResponse> {
        return this.authService.register(registerDto);
    }

    /**
     * Login with credentials
     * POST /auth/login
     *
     * @param loginDto - Email and password
     * @returns User and JWT token
     *
     * Response codes:
     * - 200 OK: Success
     * - 400 Bad Request: Validation errors
     * - 401 Unauthorized: Invalid credentials
     */
    @Post('login')
    @HttpCode(HttpStatus.OK) // Login returns 200, not 201
    async login(@Body() loginDto: LoginDto): Promise<AuthResponse> {
        return this.authService.login(loginDto);
    }

    /**
     * Get current user profile
     * GET /auth/me
     *
     * This is a protected route - requires valid JWT token.
     * Demonstrates how to:
     * 1. Use JwtAuthGuard to protect routes
     * 2. Use CurrentUser decorator to get authenticated user
     *
     * @returns Current user's profile
     *
     * Response codes:
     * - 200 OK: Success
     * - 401 Unauthorized: No/invalid token
     */
    @Get('me')
    @UseGuards(JwtAuthGuard) // Require authentication
    @HttpCode(HttpStatus.OK)
    async getProfile(@CurrentUser() user: UserDocument): Promise<{ id: string; email: string; createdAt: unknown }> {
        return {
            id: user._id.toString(),
            email: user.email,
            createdAt: user.get('createdAt'),
        };
    }
}
