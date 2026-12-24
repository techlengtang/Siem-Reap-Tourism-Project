import { defineConfig, devices } from '@playwright/test'

export default defineConfig({
    testDir: './tests',
    testMatch: ['**/e2e/*.spec.ts', '**/responsive/*.spec.ts', '**/accessibility/*.spec.ts'],
    fullyParallel: true,
    reporter: 'list',
    outputDir: './test-results',
    use: {
        baseURL: 'http://127.0.0.1:4173',
        ...devices['Desktop Chrome'],
    },
    webServer: {
        command: 'npm run dev -- --host 127.0.0.1 --port 4173 --strictPort',
        url: 'http://127.0.0.1:4173',
        env: { VITE_DATA_MODE: 'mock' },
        reuseExistingServer: false,
        timeout: 30_000,
    },
})
