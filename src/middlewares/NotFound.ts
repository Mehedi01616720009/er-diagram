import { sendError } from '@/utils/response';
import type { NextFunction, Request, Response } from 'express';

export const NotFound = (req: Request, res: Response, _next: NextFunction) => {
    return sendError(res, {
        status: 404,
        success: false,
        message: 'API Not Found',
        errorMessages: [{ path: req.originalUrl, message: 'API Not Found' }],
        stack: null,
    });
};
