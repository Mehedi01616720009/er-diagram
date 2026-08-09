import z from 'zod';
import { UserStatus } from '@generated/prisma/enums';
import { userSelectFields } from './user.constant';

// get users validation
const getUsersSchema = z.object({
    query: z.object({
        search: z.string().optional(),
        role: z.uuid().optional(),
        status: z.enum(Object.values(UserStatus)).optional(),
        isVerified: z.coerce.boolean().optional(),

        // fields
        fields: z.string().optional(),

        // expand
        expand: z.literal('role').optional(),

        // sort
        sortBy: z.enum(userSelectFields).optional(),
        sortOrder: z.enum(['asc', 'desc']).optional(),

        // pagination
        page: z.string().optional(),
        limit: z.string().optional(),
        cursor: z.string().optional(),
    }),
});

// get user validation
const getUserSchema = z.object({
    params: z.object({
        id: z.uuid(),
    }),
});

// get user by email or username validation
const getUserByEmailOrUsernameSchema = z.object({
    params: z.object({
        identifier: z.string(),
    }),
});

// create user validation
const createUserSchema = z.object({
    body: z.object({
        name: z.string().min(1).max(255),
        email: z.email(),
        role: z.uuid(),
        image: z.string().optional(),
    }),
});

// update me validation
const updateMeSchema = z.object({
    body: z.object({
        name: z.string().min(1).max(255).optional(),
        image: z.string().optional(),
        address: z
            .object({
                country: z.string().optional(),
                state: z.string().optional(),
                city: z.string().optional(),
                zipCode: z.string().optional(),
                street: z.string().optional(),
            })
            .optional(),
        phoneNumberPrefix: z.string().optional(),
        phoneNumber: z.string().optional(),
    }),
});

// update user validation
const updateUserSchema = z.object({
    params: z.object({
        id: z.uuid(),
    }),
    body: z.object({
        isVerified: z.boolean().optional(),
        name: z.string().min(1).max(255).optional(),
        role: z.uuid().optional(),
        status: z.enum(Object.values(UserStatus)).optional(),
        image: z.string().optional(),
        address: z
            .object({
                country: z.string().optional(),
                state: z.string().optional(),
                city: z.string().optional(),
                zipCode: z.string().optional(),
                street: z.string().optional(),
            })
            .optional(),
        phoneNumberPrefix: z.string().optional(),
        phoneNumber: z.string().optional(),
    }),
});

// delete or restore user validation
const deleteOrRestoreUserSchema = z.object({
    params: z.object({
        id: z.uuid(),
    }),
});

export const UserValidations = {
    getUsersSchema,
    getUserSchema,
    getUserByEmailOrUsernameSchema,
    createUserSchema,
    updateMeSchema,
    updateUserSchema,
    deleteOrRestoreUserSchema,
};
