const PERMISSION = {
    API_KEY: {
        CREATE: "api-key:create",
        READ: {
            ALL: "api-key:read:all",
            MY: "api-key:read:my",
            BY_ID: "api-key:read:id",
            MY_BY_ID: "api-key:read:my:id",
        },
    },

    PERMISSION: {
        CREATE: "permission:create",
        READ: "permission:read",
        UPDATE: "permission:update",
        DELETE: "permission:delete",
    },

    ROLE: {
        CREATE: "role:create",
        READ: {
            ALL: "role:read:all",
            BY_ID: "role:read:id",
            USER_ROLES: "role:read:user-roles",
            ROLE_USERS: "role:read:role-users",
        },
        UPDATE: "role:update",
        DELETE: "role:delete",
    },

    USER: {
        CREATE: "user:create",
        READ: {
            ALL: "user:read:all",
            ME: "user:read:me",
            BY_ID: "user:read:id",
            BY_IDENTIFIER: "user:read:identifier",
        },
        UPDATE: {
            OTHER: "user:update",
            ME: "user:update:me",
        },
        DELETE: {
            SOFT: "user:delete:soft",
            PERMANENT: "user:delete:permanent",
            RESTORE: "user:delete:restore",
        },
    },
} as const;

export default PERMISSION;
