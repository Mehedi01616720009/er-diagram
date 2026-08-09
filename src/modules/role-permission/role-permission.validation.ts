import { z } from 'zod';

// create role validation
const createRoleValidation = z.object({
    body: z.object({
        name: z.string(),
        description: z.string().optional(),
        isSystem: z.boolean().optional(),
        permissions: z.array(z.string()).optional(),
    }),
});

// update role validation
const updateRoleValidation = z.object({
    body: z.object({
        name: z.string().optional(),
        description: z.string().optional(),
        isSystem: z.boolean().optional(),
        permissions: z.array(z.string()).optional(),
    }),
});

// create permission validation
const createPermissionValidation = z.object({
    body: z.object({
        name: z.string(),
        label: z.string(),
        group: z.string(),
        description: z.string().optional(),
    }),
});

// update permission validation
const updatePermissionValidation = z.object({
    body: z.object({
        name: z.string().optional(),
        label: z.string().optional(),
        group: z.string().optional(),
        description: z.string().optional(),
    }),
});

// create user role validation
const createUserRoleValidation = z.object({
    body: z.object({
        userID: z.string(),
        roleID: z.string(),
    }),
});

export const RolePermissionValidations = {
    createRoleValidation,
    updateRoleValidation,
    createPermissionValidation,
    updatePermissionValidation,
    createUserRoleValidation,
};
