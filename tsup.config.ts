import { defineConfig } from 'tsup';

export default defineConfig({
    entry: ['src/app/server.ts'],

    format: ['esm'],

    outDir: 'dist',

    target: 'node22',

    bundle: true,

    splitting: false,

    sourcemap: true,

    clean: true,

    platform: 'node',

    external: ['@prisma/client', 'prisma'],
});
