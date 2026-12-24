# Beyond Angkor frontend foundation

This directory contains the Vue 3 frontend foundation. The Home screen and other registered routes are temporary; the destination catalogue, search, backend integration and optional features are not implemented.

## Local commands

From this directory in PowerShell:

```powershell
npm ci
npx playwright install chromium
npm run dev -- --host 127.0.0.1
npm run format:check
npm run lint
npm run typecheck
npm run test
npm run build
npm run test:e2e -- --workers=1
```

The development server reports its local URL, normally `http://127.0.0.1:5173/`. Playwright starts its own server at `http://127.0.0.1:4173/` and stops it after testing. The test suite uses Chromium; install its binary once with the command above. Unit and component tests run without a backend. Browser tests cover only implemented foundation routes and behavior.

On Windows, stop a running development or preview server before `npm ci`; active native Vite or Tailwind modules can lock files in `node_modules`.

## Public configuration

Copy `.env.example` to `.env.local` only when a local override is needed. `VITE_DATA_MODE=api` and `VITE_API_BASE_URL=/api/v1` are the safe defaults. `mock` mode is for development only and returns unavailable capability flags; production builds reject it. Every `VITE_*` value is public, so do not put credentials or private tokens in frontend environment files.

The capability path and response in [API_CONTRACT.md](../docs/API_CONTRACT.md) are still proposed. Controlled tests verify frontend behavior against that proposal; no live FastAPI integration has been verified.

## Browser review

Visit `/`, `/explore`, `/documents/technical-id` and an unknown URL. Check the Console for application errors and the Network tab for failed local assets or unexpected API calls. Use responsive mode at 320×568, 768×1024 and 1280×720, then test keyboard Tab, the skip link and the Not Found Home link. Playwright axe checks do not replace manual keyboard, zoom, screen reader or Khmer typography review. Production hosting must separately provide SPA fallback for direct nested URLs.
