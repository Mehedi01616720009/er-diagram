import type { NextFunction, Request, Response } from 'express';
import { Prisma } from '@generated/prisma/client';
import { ZodError } from 'zod';
import AppError from '../errors/AppError';
import config from '../configs';
import { sendError } from '../utils/response';
import type { TErrorMessage } from '@/interfaces/response';

const isDev = () => config.server.nodeEnv === 'development';

export const GlobalErrorHandler = (
    err: unknown,
    _req: Request,
    res: Response,
    _next: NextFunction,
) => {
    let status: number = 500;
    let success: boolean = false;
    let message: string = 'Something went wrong';
    let stack: string | null = null;
    let errorMessages: TErrorMessage[] = [
        { path: '', message: 'Something went wrong' },
    ];

    /* ──────────────────────────────────────────────
       1. App-level errors (thrown manually)
       ────────────────────────────────────────────── */
    if (err instanceof AppError) {
        status = err.status;
        message = err.message;
        errorMessages = [{ path: '', message }];
        stack = isDev() ? String(err.stack) : null;

        /* ──────────────────────────────────────────────
       2. Zod validation errors
       ────────────────────────────────────────────── */
    } else if (err instanceof ZodError) {
        status = 400;
        message = 'Validation error';
        errorMessages = err.issues.map(issue => ({
            path: issue.path.join('.'),
            message: issue.message,
        }));
        stack = isDev() ? String(err.stack) : null;

        /* ──────────────────────────────────────────────
       3. Prisma known request errors (constraint violations, not found, etc.)
       ────────────────────────────────────────────── */
    } else if (err instanceof Prisma.PrismaClientKnownRequestError) {
        stack = isDev() ? String(err.stack) : null;

        switch (err.code) {
            // Unique constraint violation
            case 'P2002': {
                status = 409;
                const target = (err.meta?.target as string[]) || [];
                message = `Duplicate value for: ${target.join(', ')}`;
                errorMessages = [{ path: target.join(', '), message }];
                break;
            }
            // Foreign key constraint violation
            case 'P2003': {
                status = 400;
                const field = (err.meta?.field_name as string) || 'unknown';
                message = `Invalid reference: ${field}`;
                errorMessages = [{ path: field, message }];
                break;
            }
            // Record not found (for update/delete)
            case 'P2025': {
                status = 404;
                message = (err.meta?.cause as string) || 'Record not found';
                errorMessages = [{ path: '', message }];
                break;
            }
            // Required field missing
            case 'P2011': {
                status = 400;
                const field = (err.meta?.constraint as string) || 'unknown';
                message = `Missing required field: ${field}`;
                errorMessages = [{ path: field, message }];
                break;
            }
            // Value too long for column
            case 'P2000': {
                status = 400;
                const field = (err.meta?.column_name as string) || 'unknown';
                message = `Value too long for field: ${field}`;
                errorMessages = [{ path: field, message }];
                break;
            }
            // Related record not found (required relation)
            case 'P2018': {
                status = 400;
                message = 'Required related record not found';
                errorMessages = [{ path: '', message }];
                break;
            }
            default: {
                status = 500;
                message = `Database error (${err.code})`;
                errorMessages = [{ path: err.code, message: err.message }];
            }
        }

        /* ──────────────────────────────────────────────
       4. Prisma validation errors (invalid query arguments)
       ────────────────────────────────────────────── */
    } else if (err instanceof Prisma.PrismaClientValidationError) {
        status = 400;
        message = 'Invalid query parameters';
        errorMessages = [{ path: '', message: err.message }];
        stack = isDev() ? String(err.stack) : null;

        /* ──────────────────────────────────────────────
       5. Prisma initialization errors (connection failures)
       ────────────────────────────────────────────── */
    } else if (err instanceof Prisma.PrismaClientInitializationError) {
        status = 503;
        message = 'Database connection failed';
        errorMessages = [{ path: '', message }];
        stack = isDev() ? String(err.stack) : null;

        /* ──────────────────────────────────────────────
       6. Prisma engine panic (critical)
       ────────────────────────────────────────────── */
    } else if (err instanceof Prisma.PrismaClientRustPanicError) {
        status = 500;
        message = 'Critical database engine error';
        errorMessages = [{ path: '', message }];
        stack = isDev() ? String(err.stack) : null;

        /* ──────────────────────────────────────────────
       7. Generic JS errors
       ────────────────────────────────────────────── */
    } else if (err instanceof Error) {
        message = err.message;
        errorMessages = [{ path: '', message }];
        stack = isDev() ? String(err.stack) : null;

        /* ──────────────────────────────────────────────
       8. Unknown errors
       ────────────────────────────────────────────── */
    } else {
        errorMessages = [{ path: '', message: 'Unknown error occurred' }];
    }

    return sendError(res, {
        status,
        success,
        message,
        errorMessages,
        stack,
    });
};
