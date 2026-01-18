/**
 * JWT Strategy
 *
 * Passport Strategies Explained:
 * ------------------------------
 * In Express with Passport, you'd configure a strategy like:
 *   passport.use(new JwtStrategy(options, (payload, done) => {
 *     const user = await User.findById(payload.sub);
 *     if (!user) return done(null, false);
 *     return done(null, user);
 *   }));
 *
 * In NestJS, strategies are classes that extend from Passport strategy base classes.
 * The @Injectable() decorator allows NestJS to manage the strategy's lifecycle
 * and inject dependencies (like ConfigService).
 *
 * How JWT Authentication Works:
 * 1. Client sends request with header: Authorization: Bearer <token>
 * 2. JwtStrategy extracts and validates the token
 * 3. If valid, validate() is called with the decoded payload
 * 4. The returned user object is attached to the request (req.user)
 * 5. If validation fails, a 401 Unauthorized response is returned
 */

import { Injectable, UnauthorizedException } from '@nestjs/common';
import { PassportStrategy } from '@nestjs/passport';
import { ExtractJwt, Strategy } from 'passport-jwt';
import { ConfigService } from '@nestjs/config';
import { InjectModel } from '@nestjs/mongoose';
import { Model } from 'mongoose';
import { User, UserDocument } from '../../users/schemas/user.schema';

/**
 * JWT Payload Interface
 * Defines the structure of data stored in the JWT token
 */
export interface JwtPayload {
    sub: string; // Subject - the user ID (standard JWT claim)
    email: string; // User's email for quick access
    iat?: number; // Issued at timestamp (added automatically)
    exp?: number; // Expiration timestamp (added automatically)
}

@Injectable()
export class JwtStrategy extends PassportStrategy(Strategy) {
    /**
     * Constructor configures the JWT strategy options
     *
     * Note: super() must be called before accessing 'this' in the constructor.
     * We pass options to the parent Strategy class.
     */
    constructor(
        private configService: ConfigService,
        @InjectModel(User.name) private userModel: Model<UserDocument>,
    ) {
        super({
            jwtFromRequest: ExtractJwt.fromAuthHeaderAsBearerToken(),
            ignoreExpiration: false,
            secretOrKey: configService.get<string>('JWT_SECRET'),
        } as any);
    }

    /**
     * Validate method - Called after JWT is verified
     *
     * This is where you can:
     * 1. Look up the user in the database
     * 2. Check if user still exists
     * 3. Check if user is active/not banned
     * 4. Transform the payload into a user object
     *
     * Whatever you return here becomes req.user in your controllers.
     *
     * @param payload - Decoded JWT payload
     * @returns User object to attach to request
     * @throws UnauthorizedException if user not found
     */
    async validate(payload: JwtPayload): Promise<UserDocument> {
        // Look up the user by ID from the token
        const user = await this.userModel.findById(payload.sub).exec();

        // If user doesn't exist (deleted account?), reject the token
        if (!user) {
            throw new UnauthorizedException('User not found. Please login again.');
        }

        // Return the user - this becomes req.user
        // Controllers can then access user info without another database query
        return user;
    }
}
