import { ILLUSTRATED_DESTINATION_CATEGORIES } from '@/constants/destinationCategories'
import type { CatalogueDestination } from '@/types/catalogue.types'

export const DESTINATION_CATALOGUE_TEST_FIXTURES: CatalogueDestination[] = Array.from(
    { length: 15 },
    (_, index) => ({
        id: `catalogue-demo-${String(index + 1).padStart(2, '0')}`,
        slug: `catalogue-demo-${String(index + 1).padStart(2, '0')}`,
        nameEn: `Catalogue demonstration ${String(index + 1).padStart(2, '0')}`,
        summary: 'Synthetic test-only catalogue record.',
        category:
            ILLUSTRATED_DESTINATION_CATEGORIES[index % ILLUSTRATED_DESTINATION_CATEGORIES.length]
                .canonicalValue,
        district: null,
        coverImage: null,
        isDemonstrationFixture: true,
    }),
)
