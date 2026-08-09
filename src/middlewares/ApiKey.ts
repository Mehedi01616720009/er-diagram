import { StatusCodes } from 'http-status-codes';
import AppError from '../errors/AppError';
import { catchAsync } from '../utils/catchAsync';
import { prisma } from '@/lib/prisma';
import { SubscriptionStatus } from '@generated/prisma/enums';

export const ApiKey = () =>
    catchAsync(async (req, _res, next) => {
        const apiKeyPayload = req.headers['x-api-key'] as string;
        if (!apiKeyPayload) {
            throw new AppError(
                StatusCodes.UNAUTHORIZED,
                'You are not authorized',
            );
        }

        // fetch api key details from database
        const apiKey = await prisma.apiKey.findUnique({
            where: {
                key: apiKeyPayload,
            },
            select: {
                ownerID: true,
                productID: true,
            },
        });
        if (!apiKey) {
            throw new AppError(
                StatusCodes.UNAUTHORIZED,
                'You are not authorized',
            );
        }

        // fetch valid subscription
        const subscription = await prisma.subscription.findUnique({
            where: {
                productID_userID: {
                    productID: apiKey.productID,
                    userID: apiKey.ownerID,
                },
            },
        });
        if (!subscription) {
            throw new AppError(
                StatusCodes.UNAUTHORIZED,
                'You are not authorized',
            );
        }

        if (subscription.status !== SubscriptionStatus.Active) {
            throw new AppError(
                StatusCodes.UNAUTHORIZED,
                'Your subscription is not active',
            );
        }

        if (subscription.expiredAt < new Date()) {
            await prisma.subscription.update({
                where: {
                    id: subscription.id,
                },
                data: {
                    status: SubscriptionStatus.Expired,
                },
            });

            throw new AppError(
                StatusCodes.UNAUTHORIZED,
                'Your subscription has expired',
            );
        }

        if (subscription.used >= subscription.limit) {
            throw new AppError(
                StatusCodes.UNAUTHORIZED,
                'You have reached your subscription limit',
            );
        }

        req.subscription = subscription;
        return next();
    });
