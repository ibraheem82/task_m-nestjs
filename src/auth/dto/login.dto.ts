/**
 * Login DTO
 *
 * Validates login credentials.
 * Less strict than registration - just needs valid format.
 */

import { IsEmail, IsString, IsNotEmpty } from 'class-validator';

export class LoginDto {
    /**
     * User email
     */
    @IsEmail({}, { message: 'Please provide a valid email address' })
    @IsNotEmpty({ message: 'Email is required' })
    email: string;

    /**
     * User password
     * We don't validate password strength here - just that it's provided.
     * Invalid credentials will be caught during authentication.
     */
    @IsString({ message: 'Password must be a string' })
    @IsNotEmpty({ message: 'Password is required' })
    password: string;
}
