import { StatusCodes } from 'http-status-codes';
import AppError from '../errors/AppError';
import { catchAsync } from '@/utils/catchAsync';

export const ParseBody = catchAsync(async (req, _res, next) => {
    /**
     * If text payload is sent in a stringified "data" field (e.g. in multipart/form-data),
     * parse it into req.body for downstream validation schemas.
     */
    if (typeof req.body?.data === 'string') {
        try {
            req.body = JSON.parse(req.body.data);
        } catch {
            throw new AppError(
                StatusCodes.BAD_REQUEST,
                'Invalid JSON format in data field',
            );
        }
    }

    /**
     * Ensure req.body is defined as an object without wiping out existing parsed form fields.
     */
    req.body = req.body || {};

    return next();
});
