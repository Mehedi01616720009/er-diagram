import type { Server } from 'http';
import { StatusCodes } from 'http-status-codes';
import app from './app.js';
import config from '@/configs';

// server initialization
let server: Server;

async function main() {
    try {
        // server initial port listener
        server = app.listen(config.server.port, () => {
            console.log(config.server.port);
        });
    } catch (err: unknown) {
        if (err instanceof Error) {
            console.log({
                status: StatusCodes.INTERNAL_SERVER_ERROR,
                success: false,
                message: 'Internal server error',
                errorMessages: {
                    path: '/',
                    message: err.message,
                },
                stack:
                    config.server.nodeEnv === 'development'
                        ? err.stack
                        : undefined,
            });
        } else {
            console.log({
                status: StatusCodes.INTERNAL_SERVER_ERROR,
                success: false,
                message: 'Internal server error',
                errorMessages: {
                    path: '/',
                    message: 'Main function error',
                },
            });
        }
    }
}

main();

// Graceful shutdown
const gracefulShutdown = () => {
    if (server) {
        server.close(() => {
            process.exit(0);
        });
    }
};

// server SIGTERM listener
process.on('SIGTERM', gracefulShutdown);

// server SIGINT listener
process.on('SIGINT', gracefulShutdown);

// server unhandled rejection listener
process.on('unhandledRejection', _reason => {
    if (server) {
        server.close(() => {
            process.exit(1);
        });
    }
    process.exit(1);
});

// server uncaught exception listener
process.on('uncaughtException', _err => {
    process.exit(1);
});
