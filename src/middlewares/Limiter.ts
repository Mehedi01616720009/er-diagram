import rateLimit from 'express-rate-limit';
import type { Request, Response } from 'express';
import { sendError } from '@/utils/response';

export const Limiter = rateLimit({
    windowMs: 15 * 60 * 1000,
    max: 45,
    keyGenerator: (req: Request) =>
        req.headers['x-api-key']?.toString() || 'anonymous',
    handler: (req: Request, res: Response) => {
        sendError(res, {
            status: 429,
            success: false,
            message: 'Too many requests',
            errorMessages: [
                {
                    path: req.originalUrl,
                    message: 'Too many requests',
                },
            ],
        });
    },
});
