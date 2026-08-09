import { FirebaseAuth } from '@/configs/firebase.config';
import type { IAccessTokenResponse } from './auth.interface';
import AppError from '@/errors/AppError';
import { prisma } from '@/lib/prisma';
import { formatUserResponse } from '../user/user.util';
import config from '@/configs';
import { createToken, verifyToken } from '@/utils/jwt';
import type { JwtPayload } from 'jsonwebtoken';

// get access token by firebase token
const getAccessTokenByFirebaseToken = async (
    firebaseToken: string,
): Promise<IAccessTokenResponse> => {
    // get user info from firebase
    const userInfo = await FirebaseAuth.verifyIdToken(firebaseToken);
    if (!userInfo?.email) {
        throw new AppError(401, 'You are not authorized');
    }

    // check if user exists in database
    const userResult = await prisma.user.findUnique({
        where: {
            email: userInfo?.email,
        },
        include: {
            userRoles: {
                select: {
                    role: {
                        select: {
                            id: true,
                            name: true,
                            permissions: true,
                        },
                    },
                },
            },
        },
    });
    if (!userResult) {
        throw new AppError(401, 'You are not authorized');
    }

    // format user
    const user = formatUserResponse(userResult);

    // create jwt payload
    const jwtPayload = {
        userID: user.id,
        role: user.role.name,
    };

    // create access token
    const accessToken = await createToken(
        jwtPayload,
        config.jwt.accessSecret as string,
        Number(config.jwt.accessExpires),
    );

    // create refresh token
    const refreshToken = await createToken(
        jwtPayload,
        config.jwt.refreshSecret as string,
        Number(config.jwt.refreshExpires),
    );

    return {
        accessToken,
        refreshToken,
    };
};

// get access token by refresh token
const getAccessToken = async (
    refreshToken: string,
): Promise<IAccessTokenResponse> => {
    // decode refresh token
    const decodedToken = verifyToken(
        refreshToken,
        config.jwt.refreshSecret as string,
    ) as JwtPayload;
    if (!decodedToken?.userID) {
        throw new AppError(401, 'You are not authorized');
    }

    // check if user exists in database
    const userResult = await prisma.user.findUnique({
        where: {
            id: decodedToken?.userID,
        },
    });
    if (!userResult) {
        throw new AppError(401, 'You are not authorized');
    }

    // create access token
    const accessToken = await createToken(
        {
            userID: decodedToken.userID,
            role: decodedToken.role,
        },
        config.jwt.accessSecret as string,
        Number(config.jwt.accessExpires),
    );

    return { accessToken };
};

export const AuthServices = {
    getAccessTokenByFirebaseToken,
    getAccessToken,
};
