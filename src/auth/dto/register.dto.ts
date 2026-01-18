/**
 * Register DTO
 *
 * Validates user registration data.
 * Ensures email is valid and password meets security requirements.
 */

import {
    IsEmail,
    IsString,
    IsNotEmpty,
    MinLength,
    MaxLength,
    Matches,
} from 'class-validator';

export class RegisterDto {
    /**
     * User email - Required and must be valid email format
     */
    @IsEmail({}, { message: 'Please provide a valid email address' })
    @IsNotEmpty({ message: 'Email is required' })
    email: string;

    /**
     * Password - Required with security requirements
     *
     * Requirements:
     * - Minimum 8 characters
     * - Maximum 50 characters
     * - At least one uppercase letter
     * - At least one lowercase letter
     * - At least one number
     *
     * The regex ensures password complexity for security.
     */
    @IsString({ message: 'Password must be a string' })
    @IsNotEmpty({ message: 'Password is required' })
    @MinLength(8, { message: 'Password must be at least 8 characters long' })
    @MaxLength(50, { message: 'Password cannot exceed 50 characters' })
    @Matches(/((?=.*\d)|(?=.*\W+))(?![.\n])(?=.*[A-Z])(?=.*[a-z]).*$/, {
        message:
            'Password must contain at least one uppercase letter, one lowercase letter, and one number or special character',
    })
    password: string;
}
