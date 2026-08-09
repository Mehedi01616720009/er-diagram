import dotenv from 'dotenv';
import path from 'path';

dotenv.config({ path: path.join(process.cwd(), '.env') });

type NodeEnv = 'development' | 'production' | 'test';

/**
 * Required Environment Variables
 */
const requiredEnvVariables = [
    // Server
    'APP_NAME',
    'VERSION',
    'NODE_ENV',
    'PORT',
    'BASE_URL',

    // Database
    'DATABASE_URL',

    // JWT
    'JWT_ACCESS_SECRET',
    'JWT_ACCESS_EXPIRES',
    'JWT_REFRESH_SECRET',
    'JWT_REFRESH_EXPIRES',

    // Origins
    'ORIGINS',

    // Cookie Domain
    'COOKIE_DOMAIN',

    // Super Admin
    'SUPER_ADMIN_PHONE_NUMBER_PREFIX',
    'SUPER_ADMIN_PHONE_NUMBER',
    'SUPER_ADMIN_EMAIL',
    'SUPER_ADMIN_NAME',

    // Firebase Admin
    'FIREBASE_PROJECT_ID',
    'FIREBASE_PRIVATE_KEY',
    'FIREBASE_CLIENT_EMAIL',
] as const;

/**
 * Fail fast if env missing
 */
requiredEnvVariables.forEach(key => {
    if (!process.env[key]) {
        throw new Error(`❌ Missing required environment variable: ${key}`);
    }
});

const config = {
    // Server Configuration
    server: {
        appName: process.env.APP_NAME!,
        version: process.env.VERSION!,
        nodeEnv: process.env.NODE_ENV as NodeEnv,
        port: parseInt(process.env.PORT!, 10),
        baseURL: process.env.BASE_URL!,
    },

    // Database Configuration
    database: {
        url: process.env.DATABASE_URL!,
    },

    // JWT Configuration
    jwt: {
        accessSecret: process.env.JWT_ACCESS_SECRET! as string,
        refreshSecret: process.env.JWT_REFRESH_SECRET! as string,

        accessExpires: process.env.JWT_ACCESS_EXPIRES! as string,
        refreshExpires: process.env.JWT_REFRESH_EXPIRES! as string,
    },

    // Origins
    origins: process.env.ORIGINS?.split(',') || [],

    // Cookie
    cookie: {
        domain: process.env.COOKIE_DOMAIN!,
    },

    // Super Admin
    superAdmin: {
        phoneNumberPrefix: process.env.SUPER_ADMIN_PHONE_NUMBER_PREFIX!,
        phoneNumber: process.env.SUPER_ADMIN_PHONE_NUMBER!,
        email: process.env.SUPER_ADMIN_EMAIL!,
        name: process.env.SUPER_ADMIN_NAME!,
    },

    // Firebase Admin
    firebaseAdmin: {
        projectId: process.env.FIREBASE_PROJECT_ID!,
        privateKey: process.env.FIREBASE_PRIVATE_KEY!,
        clientEmail: process.env.FIREBASE_CLIENT_EMAIL!,
    },
};

export default config;
