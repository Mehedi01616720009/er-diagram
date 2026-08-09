export const formatUserResponse = <T extends Record<string, any>>(
    user: T | null,
) => {
    if (!user) return user;
    if ('userRoles' in user) {
        const { userRoles, ...rest } = user as any;
        const role =
            Array.isArray(userRoles) && userRoles.length > 0
                ? userRoles[0].role
                : null;
        return {
            ...rest,
            role,
        };
    }
    return user;
};
