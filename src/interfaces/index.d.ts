import type { Subscription } from '@generated/prisma/client';
import { JwtPayload } from 'jsonwebtoken';

declare global {
    namespace Express {
        interface Request {
            user: JwtPayload;
            subscription: Subscription;
        }
    }
}
