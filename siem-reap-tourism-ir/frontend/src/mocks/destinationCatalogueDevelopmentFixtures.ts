
import {
    ILLUSTRATED_DESTINATION_CATEGORIES,
    OTHER_DESTINATION_CATEGORY,
} from '@/constants/destinationCategories'
import type {
    CatalogueDestination,
    DestinationCoordinates,
} from '@/types/catalogue.types'

interface DevelopmentPhotoAttribution {
    sourcePageUrl: string
    imageUrl: string
    creator: string
    licenseName: string
    licenseUrl: string
    attribution: string
    temporary: true
}

interface DevelopmentCatalogueRecord extends CatalogueDestination {
    subcategory: string
    province: 'Siem Reap'
    researchStatus: 'In Progress'
    verification: {
        basicInformation: false
        description: false
        location: false
        visitorInformation: false
        image: false
        sources: false
        duplicateReview: false
        readyForImport: false
    }
    photoAttribution: DevelopmentPhotoAttribution | null
    coordinates: DestinationCoordinates | null
    coordinateVerification: 'preliminary' | null
}

type DevelopmentCatalogueCandidate = Omit<
    DevelopmentCatalogueRecord,
    'coordinates' | 'coordinateVerification'
>

const LICENSES = {
    cc0: 'https://creativecommons.org/publicdomain/zero/1.0/',
    ccBy20: 'https://creativecommons.org/licenses/by/2.0/',
    ccBy40: 'https://creativecommons.org/licenses/by/4.0/',
    ccBySa20: 'https://creativecommons.org/licenses/by-sa/2.0/',
    ccBySa30: 'https://creativecommons.org/licenses/by-sa/3.0/',
    ccBySa40: 'https://creativecommons.org/licenses/by-sa/4.0/',
}

function commonsPhoto(
    filename: string,
    creator: string,
    licenseName: string,
    licenseUrl: string,
    altText: string,
): Pick<DevelopmentCatalogueRecord, 'coverImage' | 'photoAttribution'> {
    const encodedFilename = encodeURIComponent(filename)

    const imageUrl = `https://commons.wikimedia.org/wiki/Special:FilePath/${encodedFilename}?width=960`

    const sourcePageUrl = `https://commons.wikimedia.org/wiki/File:${encodedFilename}`

    return {
        coverImage: {
            src: imageUrl,
            altText,
            focalPoint: { x: 0.5, y: 0.5 },
        },
        photoAttribution: {
            sourcePageUrl,
            imageUrl,
            creator,
            licenseName,
            licenseUrl,
            attribution: `${creator}, ${licenseName}, Wikimedia Commons`,
            temporary: true,
        },
    }
}

function categoryLabel(category: CatalogueDestination['category']): string {
    if (!category) return ''

    if (category === OTHER_DESTINATION_CATEGORY.canonicalValue) {
        return OTHER_DESTINATION_CATEGORY.label
    }

    return (
        ILLUSTRATED_DESTINATION_CATEGORIES.find(
            (item) => item.canonicalValue === category,
        )?.label ?? ''
    )
}

function record(
    id: string,
    nameEn: string,
    slug: string,
    category: NonNullable<CatalogueDestination['category']>,
    summary: string,
    nameKm: string | null,
    subcategory: string,
    districtName: string | null,
    photo: Pick<
        DevelopmentCatalogueRecord,
        'coverImage' | 'photoAttribution'
    > | null = null,
): DevelopmentCatalogueCandidate {
    return {
        id,
        nameEn,
        slug,
        nameKm,
        category,
        categoryLabel: categoryLabel(category),
        district: districtName
            ? { id: districtName, name: districtName }
            : null,
        locationLabel: districtName
            ? `${districtName} District, Siem Reap Province`
            : 'Siem Reap Province',
        summary,
        coverImage: photo?.coverImage ?? null,
        photoAttribution: photo?.photoAttribution ?? null,
        subcategory,
        province: 'Siem Reap',
        researchStatus: 'In Progress',
        verification: {
            basicInformation: false,
            description: false,
            location: false,
            visitorInformation: false,
            image: false,
            sources: false,
            duplicateReview: false,
            readyForImport: false,
        },
        isDemonstrationFixture: true,
    }
}

const DESTINATION_CATALOGUE_CANDIDATES: DevelopmentCatalogueCandidate[] = [
    record(
        'DEST001',
        'Angkor Wat',
        'angkor-wat',
        'Temple and Archaeological Site',
        'An extensive Khmer sanctuary built for Suryavarman II, renowned for its monumental towers and religious art.',
        'ប្រាសាទអង្គរវត្ត',
        'Hindu temple',
        null,
        commonsPhoto(
            'Angkor Wat.jpg',
            'Bjørn Christian Tørrissen (Uspn)',
            'CC BY-SA 4.0',
            LICENSES.ccBySa40,
            'Angkor Wat viewed from the outer enclosure.',
        ),
    ),

    record(
        'DEST002',
        'Bayon Temple',
        'bayon-temple',
        'Temple and Archaeological Site',
        'A temple at the centre of Angkor Thom distinguished by sculpted faces and narrative stone reliefs.',
        'ប្រាសាទបាយ័ន',
        'Ancient temple',
        null,
        commonsPhoto(
            'Bayon temple (1).jpg',
            'Krzysztof Golik',
            'CC BY-SA 4.0',
            LICENSES.ccBySa40,
            'Bayon temple in Angkor Thom, Siem Reap Province.',
        ),
    ),

    record(
        'DEST003',
        'Ta Prohm Temple',
        'ta-prohm-temple',
        'Temple and Archaeological Site',
        'A late Angkorian Buddhist complex notable for its religious foundations and forest setting.',
        'ប្រាសាទតាព្រហ្ម',
        'Ancient temple',
        null,
        commonsPhoto(
            'Ta Prohm.jpg',
            'Sasha Isachenko',
            'CC BY-SA 3.0',
            LICENSES.ccBySa30,
            'Ta Prohm temple among the trees at Angkor.',
        ),
    ),

    record(
        'DEST025',
        'Banteay Srei Temple',
        'banteay-srei-temple',
        'Temple and Archaeological Site',
        'A compact sandstone sanctuary celebrated for its intricate carving.',
        'ប្រាសាទបន្ទាយស្រី',
        'Ancient temple',
        'Banteay Srei',
        commonsPhoto(
            'Banteay Srei - Cambodia.jpg',
            'eric molina',
            'CC BY 2.0',
            LICENSES.ccBy20,
            'Banteay Srei temple sanctuary in Cambodia.',
        ),
    ),

    record(
        'DEST026',
        'Beng Mealea Temple',
        'beng-mealea-temple',
        'Temple and Archaeological Site',
        'A forest-enclosed sandstone temple with ruined galleries.',
        'ប្រាសាទបឹងមាលា',
        'Ancient temple',
        'Svay Leu',
        commonsPhoto(
            'Beng Mealea 5.jpg',
            'K N',
            'CC BY 2.0',
            LICENSES.ccBy20,
            'Ruined galleries at Beng Mealea temple.',
        ),
    ),

    record(
        'DEST038',
        'Angkor Thom',
        'angkor-thom',
        'Historical Landmark',
        'A fortified former capital of the Khmer Empire.',
        'អង្គរធំ',
        'Walled ancient city',
        null,
        commonsPhoto(
            'Bayon Temple from Afar.jpg',
            'Hs4547',
            'CC0 1.0',
            LICENSES.cc0,
            'View toward Angkor Thom and Bayon Temple.',
        ),
    ),

    record(
        'DEST039',
        'Srah Srang',
        'srah-srang',
        'Historical Landmark',
        'A historic artificial reservoir east of Banteay Kdei.',
        'ស្រះស្រង់',
        'Historic reservoir',
        null,
        commonsPhoto(
            'Srah Srang 1.jpg',
            'Christophe95',
            'CC BY-SA 4.0',
            LICENSES.ccBySa40,
            'Srah Srang reservoir in the Angkor area.',
        ),
    ),

    record(
        'DEST043',
        'South Gate of Angkor Thom',
        'south-gate-of-angkor-thom',
        'Historical Landmark',
        'A monumental southern entrance to Angkor Thom.',
        'ខ្លោងទ្វារទន្លេអុំ',
        'Ancient monument',
        null,
        commonsPhoto(
            'South gate of Angkor Thom.jpg',
            'David Wilmot',
            'CC BY 2.0',
            LICENSES.ccBy20,
            'The southern gate of Angkor Thom.',
        ),
    ),

    record(
        'DEST050',
        'Phnom Kulen National Park',
        'phnom-kulen-national-park',
        'Natural Attraction',
        'A sacred mountain landscape combining forests, waterways and archaeological sites.',
        'ឧទ្យានជាតិភ្នំគូលែន',
        'National park',
        null,
        commonsPhoto(
            'Kulen Mountain National Park (26534688808).jpg',
            'Mig Gilbert',
            'CC BY-SA 2.0',
            LICENSES.ccBySa20,
            'Landscape of Kulen Mountain National Park.',
        ),
    ),

    record(
        'DEST051',
        'Kulen Waterfall',
        'kulen-waterfall',
        'Natural Attraction',
        'A waterfall attraction within the Phnom Kulen mountain landscape.',
        'ទឹកធ្លាក់ភ្នំគូលែន',
        'Waterfall',
        null,
        commonsPhoto(
            'Phnom Kulen 0001.jpg',
            'Stefan Fussan',
            'CC BY-SA 4.0 (also offered under earlier BY-SA versions)',
            LICENSES.ccBySa40,
            'Waterfall on Phnom Kulen.',
        ),
    ),

    record(
        'DEST052',
        'Kbal Spean',
        'kbal-spean',
        'Natural Attraction',
        'A riverbed archaeological attraction reached through a forest landscape.',
        'ក្បាលស្ពាន',
        'Riverbed archaeology',
        'Banteay Srei',
        commonsPhoto(
            'KbalSpean.jpg',
            'Prerit',
            'CC BY-SA 2.0',
            LICENSES.ccBySa20,
            'Riverbed carvings and water at Kbal Spean.',
        ),
    ),

    record(
        'DEST054',
        'Banteay Srei Butterfly Centre',
        'banteay-srei-butterfly-centre',
        'Natural Attraction',
        'A butterfly education attraction in Banteay Srei district.',
        null,
        'Butterfly centre',
        'Banteay Srei',
        commonsPhoto(
            'Dysphania sagana (3).JPG',
            'Sneha Abhyankar',
            'CC BY-SA 3.0',
            LICENSES.ccBySa30,
            'A yellow moth photographed at Banteay Srei Butterfly Centre.',
        ),
    ),

    record(
        'DEST059',
        'Angkor Botanical Garden',
        'angkor-botanical-garden',
        'Natural Attraction',
        'A garden attraction associated with botanical displays.',
        'សួនរុក្ខសាស្ត្រអង្គរ',
        'Botanical garden',
        null,
        commonsPhoto(
            'Pistia stratiotes.jpg',
            'Franz Xaver',
            'CC BY-SA 3.0',
            LICENSES.ccBySa30,
            'Aquatic plant photographed in Angkor Thom, Siem Reap.',
        ),
    ),

    record(
        'DEST064',
        'Preah Dak Traditional Noodle Village',
        'preah-dak-traditional-noodle-village',
        'Village and Community Tourism',
        'A living village associated with traditional Khmer rice noodles.',
        'ភូមិព្រះដាក់',
        'Traditional village',
        null,
        commonsPhoto(
            'Num Banh Chok.jpg',
            'Thomas Wanhoff',
            'CC BY-SA 2.0',
            LICENSES.ccBySa20,
            'Traditional Khmer rice noodles photographed in Siem Reap.',
        ),
    ),

    record(
        'DEST065',
        'Kampong Phluk',
        'kampong-phluk',
        'Village and Community Tourism',
        'A Tonle Sap community known for houses elevated on tall stilts.',
        'កំពង់ភ្លុក',
        'Stilted village',
        'Prasat Bakong',
        commonsPhoto(
            'Kompong Phluk.jpg',
            'Qilin',
            'CC BY 2.0',
            LICENSES.ccBy20,
            'A stilt house in Kampong Phluk, Cambodia.',
        ),
    ),

    record(
        'DEST067',
        'Kampong Khleang',
        'kampong-khleang',
        'Village and Community Tourism',
        'A large Tonle Sap settlement with elevated and floating structures.',
        'កំពង់ឃ្លាំង',
        'Floating and stilted village',
        'Soutr Nikum',
        commonsPhoto(
            'Kampong Khleang Village1.jpg',
            'Radek Kucharski',
            'CC BY 2.0',
            LICENSES.ccBy20,
            'Houses in Kampong Khleang village.',
        ),
    ),

    record(
        'DEST070',
        'Angkor National Museum',
        'angkor-national-museum',
        'Museum and Cultural Heritage',
        'A museum focused on Angkorian heritage.',
        'សារមន្ទីរជាតិអង្គរ',
        'Museum or visitor centre',
        null,
        commonsPhoto(
            'Angkor National Museum (I).jpg',
            'Supanut Arunoprayote',
            'CC BY 4.0',
            LICENSES.ccBy40,
            'Angkor National Museum in Siem Reap.',
        ),
    ),

    record(
        'DEST072',
        'Cambodia Landmine Museum',
        'cambodia-landmine-museum',
        'Museum and Cultural Heritage',
        'An educational attraction dedicated to awareness of landmines.',
        'សារមន្ទីរគ្រាប់មីនកម្ពុជា',
        'Museum or visitor centre',
        null,
        commonsPhoto(
            'Cambodia 2011 monuments 41.jpg',
            'Jwslubbock',
            'CC BY-SA 4.0',
            LICENSES.ccBySa40,
            'Cambodia Landmine Museum.',
        ),
    ),

    record(
        'DEST079',
        'Wat Bo',
        'wat-bo',
        'Religious Site',
        'A functioning Buddhist monastery in central Siem Reap.',
        'វត្តបូព៌',
        'Active religious site',
        null,
        commonsPhoto(
            'Wat Bo.jpg',
            'Disthan',
            'CC BY-SA 4.0',
            LICENSES.ccBySa40,
            'Wat Bo Buddhist temple in Siem Reap.',
        ),
    ),

    record(
        'DEST080',
        'Wat Preah Prom Rath',
        'wat-preah-prom-rath',
        'Religious Site',
        'A Buddhist monastery near the central market and river.',
        'វត្តព្រះព្រហ្មរ័ត្ន',
        'Active religious site',
        null,
        commonsPhoto(
            'Wat Preah Prom Rath.jpg',
            'Christophe95',
            'CC BY-SA 4.0',
            LICENSES.ccBySa40,
            'Wat Preah Prom Rath in Siem Reap.',
        ),
    ),

    record(
        'DEST084',
        'Phare, The Cambodian Circus',
        'phare-the-cambodian-circus',
        'Arts and Cultural Experience',
        'A Cambodian theatrical circus performance venue.',
        null,
        'Circus performance',
        null,
        commonsPhoto(
            'Phare Circus, Siem Reap, Cambodia - 49633491216.jpg',
            'flowcomm',
            'CC BY 2.0',
            LICENSES.ccBy20,
            'A performance at Phare Circus in Siem Reap.',
        ),
    ),

    record(
        'DEST085',
        'Angkor Silk Farm',
        'angkor-silk-farm',
        'Arts and Cultural Experience',
        'A silk-making visitor facility in Puok.',
        'កសិដ្ឋានសូត្រអង្គរ',
        'Silk production workshop',
        'Puok',
        commonsPhoto(
            'Artisans Angkor, 2018 (40).jpg',
            'Bahnfrend',
            'CC BY-SA 4.0',
            LICENSES.ccBySa40,
            'A silk handloom at the Artisans Angkor silk farm near Siem Reap.',
        ),
    ),

    record(
        'DEST088',
        'Old Market (Phsar Chas)',
        'old-market-phsar-chas',
        'Market and Shopping',
        'A central market serving shoppers in Siem Reap.',
        'ផ្សារចាស់',
        'Market',
        null,
        commonsPhoto(
            'A view of the Old Market in Siem Reap.JPG',
            'Hzh',
            'CC BY-SA 4.0',
            LICENSES.ccBySa40,
            'A view of the Old Market, also known as Psar Chas, in Siem Reap.',
        ),
    ),

    record(
        'DEST098',
        'Royal Independence Gardens',
        'royal-independence-gardens',
        'Other',
        'A garden landmark in central Siem Reap.',
        'សួនច្បារព្រះរាជដំណាក់',
        'Public garden',
        null,
        commonsPhoto(
            'Royal Independence Gardens Siem Reap.jpg',
            'Christophe95',
            'CC BY-SA 4.0',
            LICENSES.ccBySa40,
            'Royal Independence Gardens in Siem Reap, Cambodia.',
        ),
    ),
]

const PRELIMINARY_COORDINATES: Record<
    string,
    DestinationCoordinates | null
> = {
    DEST001: { latitude: 13.412472, longitude: 103.866083 },
    DEST002: { latitude: 13.441306, longitude: 103.859 },
    DEST003: { latitude: 13.434917, longitude: 103.889361 },
    DEST025: { latitude: 13.598917, longitude: 103.963278 },
    DEST026: { latitude: 13.47623, longitude: 104.23654 },
    DEST038: { latitude: 13.43345, longitude: 103.86199 },
    DEST039: { latitude: 13.43098, longitude: 103.90658 },
    DEST043: { latitude: 13.426, longitude: 103.859 },
    DEST050: { latitude: 13.548029, longitude: 104.140276 },
    DEST051: { latitude: 13.56911, longitude: 104.10832 },
    DEST052: { latitude: 13.6853, longitude: 104.01675 },
    DEST054: { latitude: 13.50869, longitude: 103.941 },
    DEST059: { latitude: 13.385457, longitude: 103.8623512 },
    DEST064: null,
    DEST065: { latitude: 13.21218, longitude: 103.97429 },
    DEST067: { latitude: 13.0488666, longitude: 104.1403275 },
    DEST070: { latitude: 13.3663815, longitude: 103.8597786 },
    DEST072: { latitude: 13.5395667, longitude: 103.9458611 },
    DEST079: null,
    DEST080: { latitude: 13.35499, longitude: 103.856919 },
    DEST084: { latitude: 13.3538065, longitude: 103.839226 },
    DEST085: { latitude: 13.43724, longitude: 103.74521 },
    DEST088: { latitude: 13.353521, longitude: 103.85591 },
    DEST098: { latitude: 13.362494, longitude: 103.860081 },
}

export const DESTINATION_CATALOGUE_DEVELOPMENT_FIXTURES: DevelopmentCatalogueRecord[] =
    DESTINATION_CATALOGUE_CANDIDATES.map((destination) => {
        const coordinates = PRELIMINARY_COORDINATES[destination.id]

        return {
            ...destination,
            coordinates,
            coordinateVerification: coordinates ? 'preliminary' : null,
        }
    })
