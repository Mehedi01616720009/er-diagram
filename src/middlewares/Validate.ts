import type { NextFunction, Request, Response } from 'express';
import { ZodObject } from 'zod';
import { catchAsync } from '../utils/catchAsync';

export const Validate = (schema: ZodObject) => {
    return catchAsync(
        async (req: Request, _res: Response, next: NextFunction) => {
            await schema.parseAsync({
                params: req.params,
                query: req.query,
                body: req.body,
                cookies: req.cookies,
            });

            next();
        },
    );
};
