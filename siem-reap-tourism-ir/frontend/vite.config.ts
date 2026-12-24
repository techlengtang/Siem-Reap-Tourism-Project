
import { fileURLToPath } from 'node:url'
import tailwindcss from '@tailwindcss/vite'
import vue from '@vitejs/plugin-vue'
import { defineConfig, loadEnv } from 'vite'
import { resolvePublicEnv } from './src/config/env.ts'

export default defineConfig(({ command, mode }) => {
    const frontendRoot = fileURLToPath(new URL('.', import.meta.url))

    resolvePublicEnv(
        loadEnv(mode, frontendRoot, 'VITE_'),
        command === 'build',
    )

    return {
        plugins: [vue(), tailwindcss()],

        resolve: {
            alias: {
                '@': fileURLToPath(new URL('./src', import.meta.url)),
            },
        },

        server: {
            proxy: {
                '/api/v1': {
                    target: 'http://127.0.0.1:8000',
                    changeOrigin: true,
                    rewrite: (path) => path.replace(/^\/api\/v1/, ''),
                },
            },
        },
    }
})
