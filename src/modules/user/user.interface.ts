import type { UserStatus } from '@generated/prisma/enums';
import type { IRole } from '../role-permission/role-permission.interface';
import type { JsonValue } from '@prisma/client/runtime/client';

export interface IUser {
    id: string;
    username: string;
    email: string;
    isVerified: boolean;
    name: string;
    role?: IRole;
    status: UserStatus;
    phoneNumberPrefix?: string | null;
    phoneNumber?: string | null;
    address?: JsonValue | Record<string, unknown> | null;
    image?: string | null;
    createdAt?: Date;
    updatedAt?: Date;
}

export interface ICreateUser {
    name: string;
    email: string;
    role: string;
    image?: string;
}

export interface IUpdateUser {
    isVerified?: boolean;
    name?: string;
    role?: string;
    status?: UserStatus;
    image?: string;
    address?: Record<string, unknown>;
    phoneNumberPrefix?: string;
    phoneNumber?: string;
}

export interface IUpdateMe {
    name?: string;
    image?: string;
    address?: Record<string, unknown>;
    phoneNumberPrefix?: string;
    phoneNumber?: string;
}

export interface IUserFilters {
    status?: UserStatus;
    isVerified?: boolean;
    role?: string;
    search?: string;
}

export type IUserSearchableFields = Pick<IUser, 'name' | 'email'>;
