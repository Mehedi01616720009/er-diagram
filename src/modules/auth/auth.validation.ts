import z from 'zod';

// get access token by firebase token
const getAccessTokenByFirebaseTokenSchema = z.object({
    body: z.object({
        firebaseToken: z.string().min(1),
    }),
});

// get access token by refresh token
const getAccessTokenSchema = z.object({
    cookies: z.object({
        refreshToken: z.string().min(1),
    }),
});

export const AuthValidations = {
    getAccessTokenByFirebaseTokenSchema,
    getAccessTokenSchema,
};
