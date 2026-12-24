import type {
    DestinationCategoryValue,
    IllustratedDestinationCategory,
} from '@/types/category.types'

export interface DestinationCategoryPresentation<
    Category extends DestinationCategoryValue = DestinationCategoryValue,
> {
    canonicalValue: Category
    label: string
    description: string
    gridArea: string
    surface: 'sandstone' | 'sage' | 'ivory' | 'sky' | 'sunshine' | 'lotus'
}

export const ILLUSTRATED_DESTINATION_CATEGORIES: DestinationCategoryPresentation<IllustratedDestinationCategory>[] =
    [
        {
            canonicalValue: 'Temple and Archaeological Site',
            label: 'Temples & Archaeology',
            description:
                'Explore ancient temples, remarkable Khmer architecture and archaeological sites.',
            gridArea: 'temples',
            surface: 'sandstone',
        },
        {
            canonicalValue: 'Natural Attraction',
            label: 'Nature',
            description: 'Discover waterfalls, forests and peaceful natural landscapes.',
            gridArea: 'nature',
            surface: 'sage',
        },
        {
            canonicalValue: 'Historical Landmark',
            label: 'Historical Landmarks',
            description: "Discover landmarks that tell the story of Siem Reap's past.",
            gridArea: 'landmarks',
            surface: 'sandstone',
        },
        {
            canonicalValue: 'Museum and Cultural Heritage',
            label: 'Museums & Heritage',
            description: 'Explore Khmer history, heritage collections and cultural treasures.',
            gridArea: 'museums',
            surface: 'ivory',
        },
        {
            canonicalValue: 'Village and Community Tourism',
            label: 'Villages & Communities',
            description: 'Experience local traditions, village life and community tourism.',
            gridArea: 'villages',
            surface: 'sky',
        },
        {
            canonicalValue: 'Market and Shopping',
            label: 'Markets & Shopping',
            description: 'Discover local markets, handmade crafts and traditional products.',
            gridArea: 'markets',
            surface: 'sunshine',
        },
        {
            canonicalValue: 'Religious Site',
            label: 'Religious Sites',
            description: 'Explore sacred places, Buddhist pagodas and spiritual heritage.',
            gridArea: 'religious',
            surface: 'lotus',
        },
        {
            canonicalValue: 'Arts and Cultural Experience',
            label: 'Arts & Culture',
            description:
                'Discover traditional performances, artistic expression and cultural experiences.',
            gridArea: 'arts',
            surface: 'lotus',
        },
    ]

export const OTHER_DESTINATION_CATEGORY: DestinationCategoryPresentation<'Other'> = {
    canonicalValue: 'Other',
    label: 'Other Attractions',
    description: '',
    gridArea: 'other',
    surface: 'ivory',
}

export function isIllustratedCategory(
    category: DestinationCategoryValue,
): category is IllustratedDestinationCategory {
    return category !== 'Other'
}
