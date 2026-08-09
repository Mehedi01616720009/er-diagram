import jwt, { type JwtPayload, type Secret } from 'jsonwebtoken';
import AppError from '../errors/AppError';

interface TokenPayload {
    userID: string;
    role: string;
}

export const createToken = (
    payload: TokenPayload,
    secret: Secret,
    expiresIn: number,
): Promise<string> => {
    return new Promise((resolve, reject) => {
        jwt.sign(payload, secret, { expiresIn }, function (err, token) {
            if (err) {
                reject(new AppError(500, 'Something went wrong'));
            } else {
                resolve(token as string);
            }
        });
    });
};

export const verifyToken = (
    token: string,
    secret: Secret,
): Promise<JwtPayload> => {
    return new Promise((resolve, reject) => {
        jwt.verify(token, secret, function (err, decoded) {
            if (err) {
                reject(new AppError(401, 'You are not authorized'));
            } else {
                resolve(decoded as JwtPayload);
            }
        });
    });
};
