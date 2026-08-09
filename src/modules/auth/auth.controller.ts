import { catchAsync } from '@/utils/catchAsync';
import { sendResponse } from '@/utils/response';
import { StatusCodes } from 'http-status-codes';
import { AuthServices } from './auth.service';
import config from '@/configs';

/* ============================================================
    GET ACCESS TOKEN BY FIREBASE TOKEN
   ============================================================ */
const getAccessTokenByFirebaseToken = catchAsync(async (req, res) => {
    const result = await AuthServices.getAccessTokenByFirebaseToken(
        req.body.firebaseToken,
    );

    res.cookie('accessToken', `Bearer ${result.accessToken}`, {
        httpOnly: true,
        secure: true,
        sameSite: 'none',
        domain: config.cookie.domain,
        maxAge: Number(config.jwt.accessExpires) * 1000,
        path: '/',
    });

    if (result.refreshToken) {
        res.cookie('refreshToken', `Bearer ${result.refreshToken}`, {
            httpOnly: true,
            secure: true,
            sameSite: 'none',
            domain: config.cookie.domain,
            maxAge: Number(config.jwt.refreshExpires) * 1000,
            path: '/',
        });
    }

    sendResponse(res, {
        status: StatusCodes.OK,
        success: true,
        message: 'Access token fetched successfully',
        data: result,
    });
});

/* ============================================================
    GET ACCESS TOKEN BY REFRESH TOKEN
   ============================================================ */
const getAccessToken = catchAsync(async (req, res) => {
    const result = await AuthServices.getAccessToken(req.cookies.refreshToken);

    res.cookie('accessToken', `Bearer ${result.accessToken}`, {
        httpOnly: true,
        secure: true,
        sameSite: 'none',
        domain: config.cookie.domain,
        maxAge: Number(config.jwt.accessExpires) * 1000,
        path: '/',
    });

    sendResponse(res, {
        status: StatusCodes.OK,
        success: true,
        message: 'Access token fetched successfully',
        data: result,
    });
});

export const AuthControllers = {
    getAccessTokenByFirebaseToken,
    getAccessToken,
};
