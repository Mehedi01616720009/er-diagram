import AppError from '@/errors/AppError';
import { prisma } from '@/lib/prisma';
import { UserStatus } from '@generated/prisma/enums';
import { StatusCodes } from 'http-status-codes';
import type { JwtPayload } from 'jsonwebtoken';
import type {
    ICreatePermission,
    ICreateRole,
    ICreateUserRole,
    IPermission,
    IRole,
    IUserRole,
} from './role-permission.interface';

// get permissions
const getPermissions = async (userData: JwtPayload): Promise<IPermission[]> => {
    const user = await prisma.user.findUnique({
        where: { id: userData.userID as string, status: UserStatus.Active },
        include: {
            userRoles: {
                include: {
                    role: {
                        select: {
                            name: true,
                        },
                    },
                },
            },
        },
    });
    if (!user) {
        throw new AppError(StatusCodes.NOT_FOUND, 'User not found');
    }

    const hasSuperAdmin = user.userRoles.some(
        role => role.role.name === 'Super Admin',
    );
    if (hasSuperAdmin) {
        return await prisma.permission.findMany();
    } else {
        const role = await prisma.role.findUnique({
            where: { id: userData.role as string },
            select: {
                permissions: true,
            },
        });
        if (!role) {
            throw new AppError(StatusCodes.NOT_FOUND, 'Role not found');
        }

        return await prisma.permission.findMany({
            where: { name: { in: role.permissions } },
        });
    }
};

// get roles
const getRoles = async (): Promise<IRole[]> => {
    return await prisma.role.findMany({
        select: {
            id: true,
            name: true,
            description: true,
            isSystem: true,
        },
    });
};

// get role by id
const getRoleById = async (id: string): Promise<IRole | null> => {
    return await prisma.role.findUnique({
        where: { id },
    });
};

// get user roles
const getUserRoles = async (userID: string): Promise<IUserRole | null> => {
    return await prisma.userRole.findUnique({
        where: { userID },
        select: {
            id: true,
            user: {
                select: {
                    id: true,
                    username: true,
                    email: true,
                    name: true,
                    status: true,
                    image: true,
                },
            },
            role: {
                select: {
                    id: true,
                    name: true,
                    isSystem: true,
                },
            },
        },
    });
};

// get role users
const getRoleUsers = async (roleID: string): Promise<IUserRole[]> => {
    return await prisma.userRole.findMany({
        where: { roleID },
        select: {
            id: true,
            user: {
                select: {
                    id: true,
                    username: true,
                    email: true,
                    name: true,
                    status: true,
                    image: true,
                },
            },
            role: {
                select: {
                    id: true,
                    name: true,
                    isSystem: true,
                },
            },
        },
    });
};

// create role
const createRole = async (payload: ICreateRole): Promise<IRole> => {
    return await prisma.role.create({
        data: payload,
    });
};

// update role
const updateRole = async (
    id: string,
    payload: Partial<ICreateRole>,
): Promise<IRole> => {
    const role = await prisma.role.findUnique({
        where: { id },
    });
    if (!role) {
        throw new AppError(StatusCodes.NOT_FOUND, 'Role not found');
    }

    if (role.isSystem) {
        throw new AppError(
            StatusCodes.FORBIDDEN,
            'System role cannot be updated',
        );
    }

    return await prisma.role.update({
        where: { id },
        data: payload,
    });
};

// delete role
const deleteRole = async (id: string): Promise<IRole> => {
    const role = await prisma.role.findUnique({
        where: { id },
    });
    if (!role) {
        throw new AppError(StatusCodes.NOT_FOUND, 'Role not found');
    }

    if (role.isSystem) {
        throw new AppError(
            StatusCodes.FORBIDDEN,
            'System role cannot be deleted',
        );
    }

    return await prisma.role.delete({
        where: { id },
    });
};

// create permission
const createPermission = async (
    payload: ICreatePermission,
): Promise<IPermission> => {
    return await prisma.permission.create({
        data: payload,
    });
};

// update permission
const updatePermission = async (
    id: string,
    payload: Partial<ICreatePermission>,
): Promise<IPermission> => {
    const permission = await prisma.permission.findUnique({
        where: { id },
    });
    if (!permission) {
        throw new AppError(StatusCodes.NOT_FOUND, 'Permission not found');
    }
    return await prisma.permission.update({
        where: { id },
        data: payload,
    });
};

// delete permission
const deletePermission = async (id: string): Promise<IPermission> => {
    const permission = await prisma.permission.findUnique({
        where: { id },
    });
    if (!permission) {
        throw new AppError(StatusCodes.NOT_FOUND, 'Permission not found');
    }
    return await prisma.permission.delete({
        where: { id },
    });
};

// assign role to user
const assignRoleToUser = async (
    payload: ICreateUserRole,
): Promise<IUserRole> => {
    return await prisma.userRole.upsert({
        where: {
            userID: payload.userID,
        },
        update: {
            roleID: payload.roleID,
        },
        create: {
            userID: payload.userID,
            roleID: payload.roleID,
        },
    });
};

export const RolePermissionServices = {
    getPermissions,
    getRoles,
    getRoleById,
    getUserRoles,
    getRoleUsers,
    createRole,
    updateRole,
    deleteRole,
    createPermission,
    updatePermission,
    deletePermission,
    assignRoleToUser,
};
