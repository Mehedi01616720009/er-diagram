import { StatusCodes } from 'http-status-codes';
import configs from '../configs';
import AppError from '../errors/AppError';
import { catchAsync } from '../utils/catchAsync';
import { verifyToken } from '@/utils/jwt';
import { prisma } from '@/lib/prisma';
import type { JwtPayload } from 'jsonwebtoken';

export const Can = (permission: string) =>
    catchAsync(async (req, _res, next) => {
        const token = req.headers.authorization;
        if (!token) {
            throw new AppError(
                StatusCodes.UNAUTHORIZED,
                'You are not authorized',
            );
        }

        // take only token from 'Bearer token'
        const accessToken = token?.split(' ')[1];
        if (!accessToken) {
            throw new AppError(
                StatusCodes.UNAUTHORIZED,
                'You are not authorized',
            );
        }

        // token verify
        try {
            const decoded = await verifyToken(
                accessToken,
                configs.jwt.accessSecret as string,
            );
            const decodedRole = decoded.role;

            // fetch role permissions from database
            const role = await prisma.role.findUnique({
                where: {
                    id: decodedRole as string,
                },
            });

            // If role is Super Admin, then allow all permissions
            if (role?.name && role?.name === 'Super Admin') {
                // set user in request
                req.user = decoded as JwtPayload;
                return next();
            }

            // Check if the user has the required permission
            const hasPermission = role?.permissions?.includes(permission);

            if (decodedRole && hasPermission) {
                // set user in request
                req.user = decoded as JwtPayload;
                return next();
            }

            throw new AppError(
                StatusCodes.UNAUTHORIZED,
                'You are not authorized',
            );
        } catch (err) {
            if (err) {
                throw new AppError(
                    StatusCodes.UNAUTHORIZED,
                    'You are not authorized',
                );
            }
        }
    });
