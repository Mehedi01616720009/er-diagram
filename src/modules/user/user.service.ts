import { prisma } from '@/lib/prisma';
import type {
    ICreateUser,
    IUpdateMe,
    IUpdateUser,
    IUser,
} from './user.interface';
import AppError from '@/errors/AppError';
import { StatusCodes } from 'http-status-codes';
import { buildUpdateData } from '@/builder/update-data-builder';
import { buildWhereClause } from '@/builder/where-builder';
import type {
    IFilterOptions,
    IOptions,
    IPaginationOptions,
    ISearchOptions,
} from '@/interfaces/pagination';
import {
    searchableUserFields,
    updatableSelfUserFields,
    updatableUserFields,
} from './user.constant';
import type { Prisma } from '@generated/prisma/client';
import type { JwtPayload } from 'jsonwebtoken';
import { getPaginate } from '@/utils/pagination';
import { formatUserResponse } from './user.util';
import { buildSelectClause } from '@/builder/select-builder';
import type { IMeta } from '@/interfaces/response';

// get users service
const getUsers = async (
    paginationOptions: IPaginationOptions,
    filterOptions: IFilterOptions,
    searchOptions: ISearchOptions,
    options: IOptions,
): Promise<{ meta: IMeta; data: IUser[] }> => {
    const { page, limit, sortBy, sortOrder, cursor } =
        getPaginate(paginationOptions);

    const whereClause = buildWhereClause(
        { ...filterOptions, isDeleted: false },
        searchOptions,
        searchableUserFields,
        {
            role: (roleID: unknown) => ({
                userRoles: {
                    some: {
                        roleID: roleID as string,
                    },
                },
            }),
        },
    );

    const fieldsList =
        typeof options.fields === 'string'
            ? options.fields.split(',')
            : options.fields;
    const expandList =
        typeof options.expand === 'string'
            ? options.expand.split(',')
            : options.expand;

    let selectClause: Record<string, unknown> | undefined = undefined;
    let includeClause: Record<string, unknown> | undefined = undefined;

    if (fieldsList && fieldsList.length > 0) {
        selectClause = buildSelectClause(fieldsList as string[]);

        if (selectClause && expandList?.includes('role')) {
            selectClause.userRoles = {
                select: {
                    role: {
                        select: {
                            id: true,
                            name: true,
                            permissions: true,
                        },
                    },
                },
            };
        }
    } else if (expandList?.includes('role')) {
        includeClause = {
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
        };
    }

    const queryArgs: Prisma.UserFindManyArgs = {
        where: whereClause,
        take: limit + 1,
        orderBy: {
            [sortBy]: sortOrder,
        },
    };

    if (selectClause) {
        queryArgs.select = selectClause as any;
    } else if (includeClause) {
        queryArgs.include = includeClause as any;
    }

    if (cursor) {
        queryArgs.cursor = { id: cursor };
        queryArgs.skip = 1;
    }

    const [users, totalDocs] = await Promise.all([
        prisma.user.findMany(queryArgs),
        prisma.user.count({
            where: whereClause,
        }),
    ]);

    const hasNextPage = users.length > limit;
    if (hasNextPage) {
        users.pop();
    }

    const nextCursor =
        users.length > 0 && hasNextPage
            ? (users[users.length - 1] as unknown as { id: string }).id
            : null;

    const totalPages = Math.ceil(totalDocs / limit);

    return {
        meta: {
            page,
            limit,
            totalDocs,
            totalPages,
            hasNextPage,
            nextCursor,
        },
        data: users.map(user => formatUserResponse(user)),
    };
};

// get me service
const getMe = async (userData: JwtPayload): Promise<IUser | null> => {
    // check if user already exists
    const user = await prisma.user.findUnique({
        where: {
            id: userData.userID as string,
            isDeleted: false,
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
    if (!user) {
        throw new AppError(StatusCodes.NOT_FOUND, 'User not found');
    }
    return formatUserResponse(user);
};

// get user by id service
const getUserById = async (id: string): Promise<IUser | null> => {
    // check if user already exists
    const user = await prisma.user.findUnique({
        where: {
            id,
            isDeleted: false,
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
    if (!user) {
        throw new AppError(StatusCodes.NOT_FOUND, 'User not found');
    }
    return formatUserResponse(user);
};

// get user by email or username service
const getUserByEmailOrUsername = async (
    identifier: string,
): Promise<IUser | null> => {
    // check if user already exists
    const user = await prisma.user.findFirst({
        where: {
            OR: [{ email: identifier }, { username: identifier }],
            isDeleted: false,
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
    if (!user) {
        throw new AppError(StatusCodes.NOT_FOUND, 'User not found');
    }
    return formatUserResponse(user);
};

// create user service
const createUser = async (
    payload: ICreateUser,
    file?: Express.Multer.File,
): Promise<IUser> => {
    // check if user already exists
    const existingUser = await prisma.user.findUnique({
        where: {
            email: payload.email,
        },
    });
    if (existingUser) {
        throw new AppError(StatusCodes.CONFLICT, 'User already exists');
    }

    const username = String(payload.email.split('@')[0]).toLowerCase();
    // check if username already exists
    const existingUsername = await prisma.user.findUnique({
        where: {
            username,
        },
    });
    if (existingUsername) {
        throw new AppError(StatusCodes.CONFLICT, 'Username already exists');
    }

    // use transaction
    try {
        const user = await prisma.$transaction(async () => {
            const result = await prisma.user.create({
                data: {
                    username,
                    email: payload.email,
                    name: payload.name,
                    ...(file?.path ? { image: file.path } : {}),
                },
            });

            await prisma.userRole.create({
                data: {
                    userID: result.id,
                    roleID: payload.role,
                },
            });

            return result;
        });

        return user;
    } catch (error) {
        throw new AppError(
            StatusCodes.INTERNAL_SERVER_ERROR,
            'Failed to create user',
        );
    }
};

// update me service
const updateMe = async (
    userData: JwtPayload,
    payload: Partial<IUpdateMe>,
    file?: Express.Multer.File,
): Promise<IUser> => {
    const id = userData.userID as string;
    // check if user already exists
    const existingUser = await prisma.user.findUnique({
        where: {
            id,
        },
    });
    if (!existingUser) {
        throw new AppError(StatusCodes.NOT_FOUND, 'User not found');
    }

    // build dynamic update data only
    const updatedData = buildUpdateData(
        existingUser as Record<string, unknown>,
        payload as Record<string, unknown>,
        updatableSelfUserFields,
    );

    // update self
    const result = await prisma.user.update({
        where: {
            id,
        },
        data: {
            ...updatedData,
            ...(file?.path ? { image: file.path } : {}),
        },
    });

    return result;
};

// update user service
const updateUser = async (
    id: string,
    payload: Partial<IUpdateUser>,
    file?: Express.Multer.File,
): Promise<IUser> => {
    // check if user already exists
    const existingUser = await prisma.user.findUnique({
        where: {
            id,
        },
    });
    if (!existingUser) {
        throw new AppError(StatusCodes.NOT_FOUND, 'User not found');
    }

    if (payload?.role) {
        const existingRole = await prisma.role.findUnique({
            where: {
                id: payload.role,
            },
        });
        if (!existingRole) {
            throw new AppError(StatusCodes.NOT_FOUND, 'Role not found');
        }
    }

    // build dynamic update data only
    const updatedData = buildUpdateData(
        existingUser as Record<string, unknown>,
        payload as Record<string, unknown>,
        updatableUserFields,
    );

    // use transaction
    try {
        const user = await prisma.$transaction(async () => {
            const result = await prisma.user.update({
                where: {
                    id,
                },
                data: {
                    ...updatedData,
                    ...(file?.path ? { image: file.path } : {}),
                },
            });

            // handle user role update separately
            if (payload?.role) {
                await prisma.userRole.upsert({
                    where: {
                        userID: id,
                    },
                    update: {
                        roleID: payload.role,
                    },
                    create: {
                        userID: id,
                        roleID: payload.role,
                    },
                });
            }

            return result;
        });

        return user;
    } catch (error) {
        throw new AppError(
            StatusCodes.INTERNAL_SERVER_ERROR,
            'Failed to update user',
        );
    }
};

// delete user service
const deleteUser = async (id: string): Promise<IUser> => {
    // check if user already exists
    const existingUser = await prisma.user.findFirst({
        where: {
            id,
            isDeleted: false,
        },
    });
    if (!existingUser) {
        throw new AppError(StatusCodes.NOT_FOUND, 'User not found');
    }

    // delete user
    const result = await prisma.user.update({
        where: {
            id,
        },
        data: {
            isDeleted: true,
        },
    });

    return result;
};

// restore user service
const restoreUser = async (id: string): Promise<IUser> => {
    // check if user already exists
    const existingUser = await prisma.user.findFirst({
        where: {
            id,
            isDeleted: true,
        },
    });
    if (!existingUser) {
        throw new AppError(StatusCodes.NOT_FOUND, 'User not found');
    }

    // restore user
    const result = await prisma.user.update({
        where: {
            id,
        },
        data: {
            isDeleted: false,
        },
    });

    return result;
};

export const UserServices = {
    getUsers,
    getMe,
    getUserById,
    getUserByEmailOrUsername,
    createUser,
    updateMe,
    updateUser,
    deleteUser,
    restoreUser,
};
