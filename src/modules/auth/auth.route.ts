import { Router } from 'express';
import { Validate } from '@/middlewares/Validate';
import { AuthControllers } from './auth.controller';
import { AuthValidations } from './auth.validation';

const router: Router = Router();

// get access token by firebase token
router.post(
    '/get-access-token-by-firebase-token',
    Validate(AuthValidations.getAccessTokenByFirebaseTokenSchema),
    AuthControllers.getAccessTokenByFirebaseToken,
);

// get access token by refresh token
router.post(
    '/get-access-token-by-refresh-token',
    Validate(AuthValidations.getAccessTokenSchema),
    AuthControllers.getAccessToken,
);

export const AuthRoutes = router;
