/**
 * All Exception Filter
 *
 * This filter catches ALL exceptions, including non-HTTP errors.
 * It ensures that even unexpected errors return a proper JSON response
 * instead of crashing the server or returning HTML.
 *
 * Use this for production to ensure no unhandled errors leak stack traces.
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

@Catch() // No argument = catch ALL exceptions
export class AllExceptionsFilter implements ExceptionFilter {
    private readonly logger = new Logger(AllExceptionsFilter.name);

    catch(exception: unknown, host: ArgumentsHost): void {
        const ctx = host.switchToHttp();
        const response = ctx.getResponse<Response>();
        const request = ctx.getRequest<Request>();

        // Determine the status code
        const status =
            exception instanceof HttpException
                ? exception.getStatus()
                : HttpStatus.INTERNAL_SERVER_ERROR;

        // Determine the message
        let message: string;
        if (exception instanceof HttpException) {
            const exceptionResponse = exception.getResponse();
            message =
                typeof exceptionResponse === 'string'
                    ? exceptionResponse
                    : (exceptionResponse as Record<string, unknown>).message?.toString() ||
                    exception.message;
        } else if (exception instanceof Error) {
            message = 'Internal server error';
            // Log the actual error for debugging
            this.logger.error(
                `Unhandled exception: ${exception.message}`,
                exception.stack,
            );
        } else {
            message = 'Internal server error';
        }

        // Build and send response
        response.status(status).json({
            statusCode: status,
            message,
            error: status === HttpStatus.INTERNAL_SERVER_ERROR ? 'Internal Server Error' : HttpStatus[status],
            timestamp: new Date().toISOString(),
            path: request.url,
        });
    }
}
