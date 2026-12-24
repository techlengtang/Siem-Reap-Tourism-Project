import { DESTINATION_CATALOGUE_DEVELOPMENT_FIXTURES } from '@/mocks/destinationCatalogueDevelopmentFixtures'

import type {
    FeaturedDestination,
    FeaturedDestinationsResult,
} from '@/types/featuredDestination.types'

const catalogueSlugs = new Set(
    DESTINATION_CATALOGUE_DEVELOPMENT_FIXTURES.map((destination) => destination.slug),
)

const featuredDestinations: FeaturedDestination[] = [
    {
        slug: 'angkor-wat',
        nameEn: 'Angkor Wat',
        locationLabel: 'Siem Reap Province, Cambodia',
        summary: 'A temple complex in the Angkor archaeological landscape.',
        coverImage: {
            src: 'https://thumb.wikimedia.org/wikipedia/commons/thumb/8/82/Cambodia_2638B_-_Angkor_Wat.jpg/1280px-Cambodia_2638B_-_Angkor_Wat.jpg',
            altText: 'Angkor Wat viewed from the outer enclosure.',
            width: 1280,
            height: 862,
            focalPoint: { x: 0.5, y: 0.5 },
        },
        photoAttribution: {
            sourcePageUrl:
                'https://commons.wikimedia.org/wiki/File:Cambodia_2638B_-_Angkor_Wat.jpg',
            imageUrl:
                'https://thumb.wikimedia.org/wikipedia/commons/thumb/8/82/Cambodia_2638B_-_Angkor_Wat.jpg/1280px-Cambodia_2638B_-_Angkor_Wat.jpg',
            photographer: 'Dennis G. Jarvis',
            licenseName: 'CC BY-SA 2.0',
            licenseUrl: 'https://creativecommons.org/licenses/by-sa/2.0/',
        },
    },
    {
        slug: 'phnom-kulen',
        nameEn: 'Phnom Kulen',
        locationLabel: 'Siem Reap Province, Cambodia',
        summary: 'A waterfall on Phnom Kulen.',
        coverImage: {
            src: 'https://thumb.wikimedia.org/wikipedia/commons/thumb/0/07/Waterfall%2C_Kulen_Mountain_National_Park_%2840362032012%29.jpg/960px-Waterfall%2C_Kulen_Mountain_National_Park_%2840362032012%29.jpg',
            altText: 'Waterfall on Phnom Kulen.',
            width: 960,
            height: 640,
            focalPoint: { x: 0.5, y: 0.48 },
        },
        photoAttribution: {
            sourcePageUrl:
                'https://commons.wikimedia.org/wiki/File:Waterfall,_Kulen_Mountain_National_Park_(40362032012).jpg',
            imageUrl:
                'https://thumb.wikimedia.org/wikipedia/commons/thumb/0/07/Waterfall%2C_Kulen_Mountain_National_Park_%2840362032012%29.jpg/960px-Waterfall%2C_Kulen_Mountain_National_Park_%2840362032012%29.jpg',
            photographer: 'Mig Gilbert',
            licenseName: 'CC BY-SA 2.0',
            licenseUrl: 'https://creativecommons.org/licenses/by-sa/2.0/',
        },
    },
    {
        slug: 'kampong-phluk',
        nameEn: 'Kampong Phluk',
        locationLabel: 'Tonlé Sap, Siem Reap Province',
        summary: 'A floating village beside Tonlé Sap.',
        coverImage: {
            src: 'https://thumb.wikimedia.org/wikipedia/commons/thumb/2/2f/Floating_villages_of_Cambodia.jpg/960px-Floating_villages_of_Cambodia.jpg',
            altText: 'Raised houses in the Kampong Phluk floating village.',
            width: 960,
            height: 720,
            focalPoint: { x: 0.5, y: 0.5 },
        },
        photoAttribution: {
            sourcePageUrl:
                'https://commons.wikimedia.org/wiki/File:Floating_villages_of_Cambodia.jpg',
            imageUrl:
                'https://thumb.wikimedia.org/wikipedia/commons/thumb/2/2f/Floating_villages_of_Cambodia.jpg/960px-Floating_villages_of_Cambodia.jpg',
            photographer: 'Divya Manian',
            licenseName: 'CC BY 2.0',
            licenseUrl: 'https://creativecommons.org/licenses/by/2.0/',
        },
    },
    {
        slug: 'banteay-srei',
        nameEn: 'Banteay Srei',
        locationLabel: 'Siem Reap Province, Cambodia',
        summary: 'A temple within the Angkor region.',
        coverImage: {
            src: 'https://thumb.wikimedia.org/wikipedia/commons/thumb/a/a4/Banteay_Srei_-_Cambodia.jpg/960px-Banteay_Srei_-_Cambodia.jpg',
            altText: 'Banteay Srei temple in Cambodia.',
            width: 960,
            height: 720,
            focalPoint: { x: 0.5, y: 0.5 },
        },
        photoAttribution: {
            sourcePageUrl: 'https://commons.wikimedia.org/wiki/File:Banteay_Srei_-_Cambodia.jpg',
            imageUrl:
                'https://thumb.wikimedia.org/wikipedia/commons/thumb/a/a4/Banteay_Srei_-_Cambodia.jpg/960px-Banteay_Srei_-_Cambodia.jpg',
            photographer: 'eric molina',
            licenseName: 'CC BY 2.0',
            licenseUrl: 'https://creativecommons.org/licenses/by/2.0/',
        },
    },
    {
        slug: 'angkor-national-museum',
        nameEn: 'Angkor National Museum',
        locationLabel: 'Siem Reap, Cambodia',
        summary: 'A museum in Siem Reap.',
        coverImage: {
            src: 'https://thumb.wikimedia.org/wikipedia/commons/thumb/4/46/Angkor_National_Museum_%28I%29.jpg/960px-Angkor_National_Museum_%28I%29.jpg',
            altText: 'Angkor National Museum in Siem Reap.',
            width: 960,
            height: 640,
            focalPoint: { x: 0.5, y: 0.5 },
        },
        photoAttribution: {
            sourcePageUrl: 'https://commons.wikimedia.org/wiki/File:Angkor_National_Museum_(I).jpg',
            imageUrl:
                'https://thumb.wikimedia.org/wikipedia/commons/thumb/4/46/Angkor_National_Museum_%28I%29.jpg/960px-Angkor_National_Museum_%28I%29.jpg',
            photographer: 'Supanut Arunoprayote',
            licenseName: 'CC BY 4.0',
            licenseUrl: 'https://creativecommons.org/licenses/by/4.0/',
        },
    },
    {
        slug: 'tonle-sap',
        nameEn: 'Tonle Sap',
        locationLabel: 'Siem Reap Province, Cambodia',
        summary: 'A floating village on Tonle Sap lake near Siem Reap.',
        coverImage: {
            src: 'https://thumb.wikimedia.org/wikipedia/commons/thumb/d/df/The_floating_village-Tonle_Sap_lake.jpg/960px-The_floating_village-Tonle_Sap_lake.jpg',
            altText: 'Floating village on Tonle Sap lake near Siem Reap.',
            width: 960,
            height: 540,
            focalPoint: { x: 0.5, y: 0.5 },
        },
        photoAttribution: {
            sourcePageUrl:
                'https://commons.wikimedia.org/wiki/File:The_floating_village-Tonle_Sap_lake.jpg',
            imageUrl:
                'https://thumb.wikimedia.org/wikipedia/commons/thumb/d/df/The_floating_village-Tonle_Sap_lake.jpg/960px-The_floating_village-Tonle_Sap_lake.jpg',
            photographer: 'David Sim',
            licenseName: 'CC BY 2.0',
            licenseUrl: 'https://creativecommons.org/licenses/by/2.0/',
        },
    },
]

for (const destination of featuredDestinations) {
    destination.detailsAvailable = catalogueSlugs.has(destination.slug)
}

export async function getFeaturedDestinationsMock(): Promise<FeaturedDestinationsResult> {
    return {
        items: featuredDestinations.slice(0, 6),
        source: 'development-mock',
    }
}
