import { buildUploadPath } from '@/utils/mediaPath';
import fs from 'fs';
import multer from 'multer';
import path from 'path';

const folderMap: Record<string, string> = {
    image: 'images',
    video: 'videos',
    'application/pdf': 'pdf',
    'text/plain': 'docs',
    'application/msword': 'docs',
    'application/vnd.openxmlformats-officedocument.wordprocessingml.document':
        'docs',
    'application/sql': 'sql',
};

const storage = multer.diskStorage({
    destination(_req, file, cb) {
        const type = file.mimetype?.split('/')[0];

        const folder =
            folderMap[file?.mimetype || ''] || folderMap[type || ''] || 'docs';

        const uploadPath = buildUploadPath(folder);

        fs.mkdirSync(uploadPath, { recursive: true });
        cb(null, uploadPath);
    },

    filename(_req, file, cb) {
        const ext = path.extname(file.originalname).toLowerCase();

        const type = file.mimetype?.split('/')[0];
        const folder =
            folderMap[file.mimetype || ''] || folderMap[type || ''] || 'docs';

        // Create short clean prefix
        const prefixMap: Record<string, string> = {
            images: 'img',
            videos: 'vid',
            pdf: 'pdf',
            docs: 'doc',
            sql: 'sql',
        };

        const prefix = prefixMap[folder] || 'file';

        const uniqueId = Math.random().toString(36).substring(2, 8);

        cb(null, `${prefix}-${uniqueId}${ext}`);
    },
});

export const Upload = multer({ storage });
