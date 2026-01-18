/**
 * Auth Module
 *
 * Configures and exports authentication functionality:
 * - JWT token generation and validation
 * - User authentication (register, login)
 * - Guards for protecting routes
 */

import { Module } from '@nestjs/common';
import { JwtModule, JwtModuleOptions } from '@nestjs/jwt';
import { PassportModule } from '@nestjs/passport';
import { ConfigModule, ConfigService } from '@nestjs/config';
import { AuthController } from './auth.controller';
import { AuthService } from './auth.service';
import { JwtStrategy } from './strategies/jwt.strategy';
import { UsersModule } from '../users/users.module';

@Module({
    imports: [
        /**
         * UsersModule provides access to the User model
         * We need this to look up users during authentication
         */
        UsersModule,

        /**
         * PassportModule registers Passport with NestJS
         * defaultStrategy: 'jwt' makes JWT the default auth strategy
         */
        PassportModule.register({ defaultStrategy: 'jwt' }),

        /**
         * JwtModule.registerAsync configures JWT token generation
         *
         * We use registerAsync (instead of register) to:
         * 1. Wait for ConfigModule to load
         * 2. Inject ConfigService to get secret and expiration from env
         *
         * Options:
         * - secret: The key used to sign tokens (must match JwtStrategy)
         * - signOptions.expiresIn: Token expiration time (e.g., '1d', '24h', '3600s')
         */
        JwtModule.registerAsync({
            imports: [ConfigModule],
            inject: [ConfigService],
            useFactory: async (configService: ConfigService): Promise<JwtModuleOptions> => ({
                secret: configService.get<string>('JWT_SECRET'),
                signOptions: {
                    expiresIn: (configService.get<string>('JWT_EXPIRATION') || '1d') as any,
                },
            }),
        }),
    ],

    controllers: [AuthController],

    providers: [
        AuthService,
        JwtStrategy, // Register the strategy as a provider
    ],

    /**
     * Export JwtStrategy and PassportModule so other modules can use:
     * - JwtAuthGuard (needs JwtStrategy)
     * - The guard can be used in any controller
     */
    exports: [JwtStrategy, PassportModule],
})
export class AuthModule { }
