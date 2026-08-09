import { catchAsync } from '@/utils/catchAsync';
import fs from 'fs';
import path from 'path';
import sharp from 'sharp';

export const OptimizeImage = catchAsync(async (req, _res, next) => {
    if (!req.file || !req.file.mimetype.startsWith('image/')) {
        return next();
    }

    const originalPath = req.file.path;
    const optimizedPath = originalPath.replace(
        path.extname(originalPath),
        '.webp',
    );

    await sharp(originalPath)
        .resize(1200, 1200, { fit: 'inside' })
        .webp({ quality: 75 })
        .toFile(optimizedPath);

    fs.unlinkSync(originalPath);

    req.file.path = optimizedPath;
    req.file.filename = path.basename(optimizedPath);
    req.file.mimetype = 'image/webp';

    next();
});
