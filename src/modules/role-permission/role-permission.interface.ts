import type { IUser } from '@/modules/user/user.interface';

export interface IPermission {
    id: string;
    name: string;
    label: string;
    group?: string;
    description: string | null;
    createdAt?: Date;
    updatedAt?: Date;
}

export interface IRole {
    id: string;
    name: string;
    description: string | null;
    isSystem?: boolean;
    permissions?: string[];
    createdAt?: Date;
    updatedAt?: Date;
    userRoles?: IUserRole[];
}

export interface IUserRole {
    id: string;
    userID?: string;
    roleID?: string;
    createdAt?: Date;
    updatedAt?: Date;
    user?: Partial<IUser>;
    role?: Partial<IRole>;
}

export interface ICreateRole {
    name: string;
    description?: string;
    isSystem?: boolean;
    permissions?: string[];
}

export interface ICreatePermission {
    name: string;
    label: string;
    group: string;
    description?: string;
}

export interface ICreateUserRole {
    userID: string;
    roleID: string;
}
