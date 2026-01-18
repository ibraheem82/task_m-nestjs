/**
 * Auth Service
 *
 * Handles all authentication business logic:
 * - User registration with password hashing
 * - User login with credential validation
 * - JWT token generation
 *
 * Security Best Practices Implemented:
 * 1. Passwords hashed with bcrypt (cost factor 10)
 * 2. Timing-safe password comparison (bcrypt.compare handles this)
 * 3. Generic error messages to prevent user enumeration
 * 4. JWT tokens with expiration
 */

import {
    Injectable,
    ConflictException,
    UnauthorizedException,
} from '@nestjs/common';
import { JwtService } from '@nestjs/jwt';
import { InjectModel } from '@nestjs/mongoose';
import { Model } from 'mongoose';
import * as bcrypt from 'bcrypt';
import { User, UserDocument } from '../users/schemas/user.schema';
import { RegisterDto, LoginDto } from './dto';
import { JwtPayload } from './strategies/jwt.strategy';

/**
 * Response type for auth endpoints
 */
export interface AuthResponse {
    user: {
        id: string;
        email: string;
    };
    accessToken: string;
}

@Injectable()
export class AuthService {
    /**
     * Bcrypt rounds (cost factor)
     * 10 is a good balance between security and performance.
     * Higher = more secure but slower.
     */
    private readonly BCRYPT_ROUNDS = 10;

    constructor(
        @InjectModel(User.name) private userModel: Model<UserDocument>,
        private jwtService: JwtService,
    ) { }

    /**
     * Register a new user
     *
     * @param registerDto - Validated registration data
     * @returns User object and JWT token
     * @throws ConflictException if email already exists
     *
     * Flow:
     * 1. Check if email already exists
     * 2. Hash the password
     * 3. Create and save the user
     * 4. Generate JWT token
     * 5. Return user data and token
     */
    async register(registerDto: RegisterDto): Promise<AuthResponse> {
        const { email, password } = registerDto;

        // Check if user already exists
        const existingUser = await this.userModel.findOne({ email }).exec();
        if (existingUser) {
            throw new ConflictException('Email already registered');
        }

        // Hash the password
        // bcrypt.hash(password, rounds) handles salt generation automatically
        const hashedPassword = await bcrypt.hash(password, this.BCRYPT_ROUNDS);

        // Create the user
        const user = new this.userModel({
            email,
            password: hashedPassword,
        });
        await user.save();

        // Generate JWT token
        const token = this.generateToken(user);

        return {
            user: {
                id: user._id.toString(),
                email: user.email,
            },
            accessToken: token,
        };
    }

    /**
     * Login with email and password
     *
     * @param loginDto - Validated login credentials
     * @returns User object and JWT token
     * @throws UnauthorizedException if credentials are invalid
     *
     * Security Note:
     * We use the same error message for "user not found" and "wrong password"
     * to prevent user enumeration attacks (attackers can't tell if an email exists).
     */
    async login(loginDto: LoginDto): Promise<AuthResponse> {
        const { email, password } = loginDto;

        // Find user by email
        const user = await this.userModel.findOne({ email }).exec();

        if (!user) {
            // Generic message prevents user enumeration
            throw new UnauthorizedException('Invalid email or password');
        }

        // Compare password with stored hash
        // bcrypt.compare handles timing-safe comparison
        const isPasswordValid = await bcrypt.compare(password, user.password);

        if (!isPasswordValid) {
            throw new UnauthorizedException('Invalid email or password');
        }

        // Generate JWT token
        const token = this.generateToken(user);

        return {
            user: {
                id: user._id.toString(),
                email: user.email,
            },
            accessToken: token,
        };
    }

    /**
     * Generate JWT token for a user
     *
     * @param user - User document
     * @returns Signed JWT token string
     *
     * The payload includes:
     * - sub: User ID (standard JWT claim for "subject")
     * - email: User's email for quick access
     *
     * JwtService automatically adds:
     * - iat: Issued at timestamp
     * - exp: Expiration timestamp (based on JWT_EXPIRATION env var)
     */
    private generateToken(user: UserDocument): string {
        const payload: JwtPayload = {
            sub: user._id.toString(),
            email: user.email,
        };

        return this.jwtService.sign(payload);
    }
}
