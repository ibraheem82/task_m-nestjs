/**
 * HTTP Exception Filter
 *
 * Exception Filters in NestJS Explained:
 * --------------------------------------
 * In Express, you'd use error-handling middleware:
 *   app.use((err, req, res, next) => {
 *     const status = err.status || 500;
 *     res.status(status).json({ message: err.message });
 *   });
 *
 * In NestJS, Exception Filters provide a cleaner approach:
 * - @Catch() decorator specifies which exceptions to handle
 * - Filters can be applied at method, controller, or global level
 * - They have access to the request/response context
 *
 * This filter catches all HttpExceptions and formats them consistently.
 *
 * Benefits:
 * 1. Consistent error response format across the API
 * 2. Centralized error handling logic
 * 3. Easy to add logging, monitoring, etc.
 */

import {
    ExceptionFilter,
    Catch,
    ArgumentsHost,
    HttpException,
    HttpStatus,
    Logger,
} from '@nestjs/common';
import { Request, Response } from 'express';

/**
 * Standard error response format
 */
interface ErrorResponse {
    statusCode: number;
    message: string | string[];
    error: string;
    timestamp: string;
    path: string;
}

@Catch(HttpException)
export class HttpExceptionFilter implements ExceptionFilter {
    private readonly logger = new Logger(HttpExceptionFilter.name);

    /**
     * Catch and handle HttpExceptions
     *
     * @param exception - The thrown HttpException
     * @param host - ArgumentsHost provides access to request/response
     */
    catch(exception: HttpException, host: ArgumentsHost): void {
        const ctx = host.switchToHttp();
        const response = ctx.getResponse<Response>();
        const request = ctx.getRequest<Request>();
        const status = exception.getStatus();

        // Get the exception response (can be string or object)
        const exceptionResponse = exception.getResponse();

        // Extract message (handles both string and object responses)
        let message: string | string[];
        let error: string;

        if (typeof exceptionResponse === 'string') {
            message = exceptionResponse;
            error = HttpStatus[status] || 'Error';
        } else if (typeof exceptionResponse === 'object') {
            const responseObj = exceptionResponse as Record<string, unknown>;
            message = (responseObj.message as string | string[]) || exception.message;
            error = (responseObj.error as string) || HttpStatus[status] || 'Error';
        } else {
            message = exception.message;
            error = HttpStatus[status] || 'Error';
        }

        // Build the error response
        const errorResponse: ErrorResponse = {
            statusCode: status,
            message,
            error,
            timestamp: new Date().toISOString(),
            path: request.url,
        };

        // Log the error (useful for debugging and monitoring)
        this.logger.error(
            `${request.method} ${request.url} - ${status} - ${JSON.stringify(message)}`,
        );

        // Send the response
        response.status(status).json(errorResponse);
    }
}
