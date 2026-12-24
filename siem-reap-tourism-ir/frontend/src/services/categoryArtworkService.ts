
import type { CategoryArtworkMap } from '@/types/category.types'

export async function getDevelopmentCategoryArtwork(): Promise<CategoryArtworkMap> {
    if (!import.meta.env.DEV) {
        return {}
    }

    const provider = await import('@/mocks/categoryArtworkMockProvider')

    return provider.categoryArtwork
}
