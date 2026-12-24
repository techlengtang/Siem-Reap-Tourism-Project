import { resolvePublicEnv } from './env'

import type { PublicEnv } from './env'

export function getPublicEnv(): PublicEnv {
    return resolvePublicEnv(import.meta.env, import.meta.env.PROD)
}
