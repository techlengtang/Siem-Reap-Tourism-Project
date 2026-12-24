
import type { CulturalStoryArtwork } from '@/types/culturalStory.types'

export async function getDevelopmentCulturalStoryArtwork(): Promise<CulturalStoryArtwork | null> {
    if (!import.meta.env.DEV) {
        return null
    }

    const provider = await import('@/mocks/culturalStoryArtworkMockProvider')

    return provider.culturalStoryArtwork
}
