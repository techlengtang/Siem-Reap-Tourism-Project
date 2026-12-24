import { expect, test } from '@playwright/test'

test('Home renders discovery sections without scaffold branding or startup API requests', async ({
    page,
}) => {
    const apiRequests: string[] = []
    const pageErrors: string[] = []
    const consoleProblems: string[] = []
    const failedRequests: string[] = []
    page.on('request', (request) => {
        if (request.url().includes('/api/v1/')) apiRequests.push(request.url())
    })
    page.on('pageerror', (error) => pageErrors.push(error.message))
    page.on('console', (message) => {
        if (['error', 'warning'].includes(message.type())) consoleProblems.push(message.text())
    })
    page.on('requestfailed', (request) => {
        if (new URL(request.url()).origin === 'http://127.0.0.1:4173') {
            failedRequests.push(request.url())
        }
    })

    await page.goto('/')
    await expect(
        page.getByRole('heading', { level: 1, name: /Discover the wonders.*of Siem Reap/ }),
    ).toBeVisible()
    await expect(page.locator('#main-content').getByText('Every Place Has a Story.')).toBeVisible()
    await expect(page.getByRole('heading', { name: 'Places worth discovering.' })).toBeVisible()
    await expect(
        page.getByRole('heading', { name: 'Discover your kind of adventure.' }),
    ).toBeVisible()
    await expect(page.getByRole('heading', { name: "There's more beyond Angkor." })).toBeVisible()
    await expect(
        page.getByRole('heading', { name: 'A new adventure around every corner.' }),
    ).toBeVisible()
    await expect(
        page.getByRole('heading', { name: 'Every discovery comes with a story.' }),
    ).toBeVisible()
    await expect(page.getByText('Vite + Vue')).toHaveCount(0)
    expect(apiRequests).toEqual([])
    expect(pageErrors).toEqual([])
    expect(consoleProblems).toEqual([])
    expect(failedRequests).toEqual([])
})

test('implemented and placeholder routes render through MainLayout', async ({ page }) => {
    for (const [path, heading] of [
        ['/explore', 'Explore Siem Reap'],
        ['/destinations/angkor-wat', 'Angkor Wat'],
        ['/search', 'Find your next discovery.'],
        ['/compare', 'Compare Retrieval Methods'],
        ['/documents', 'Supporting Documents'],
        ['/documents/technical-id', 'Document Details'],
        ['/about', 'Beyond the places. Behind the stories.'],
        ['/about/methodology', 'Methodology'],
        ['/about/evaluation', 'Evaluation'],
        ['/about/sources', 'Every story starts with a source.'],
        ['/privacy', 'Privacy Policy'],
        ['/terms', 'Terms of Use'],
        ['/credits', 'Behind every creation.'],
    ]) {
        await page.goto(path)
        await expect(page.getByRole('heading', { level: 1, name: heading })).toBeVisible()
        await expect(page.locator('main#main-content')).toHaveCount(1)
    }

    await page.goto('/unknown-technical-route')
    await expect(
        page.getByRole('heading', { name: "Looks like you've taken a little detour." }),
    ).toBeVisible()
    await page.getByRole('link', { name: 'Back to Home' }).click()
    await expect(page).toHaveURL('/')
})

test('direct nested refresh preserves query, hash, and browser navigation', async ({ page }) => {
    const warnings: string[] = []
    page.on('console', (message) => {
        if (message.type() === 'warning') warnings.push(message.text())
    })

    await page.goto('/explore?view=map#technical-anchor')
    await page.reload()
    await expect(page).toHaveURL(/\/explore\?view=map#technical-anchor$/)
    await expect(page.getByRole('heading', { name: 'Explore Siem Reap' })).toBeVisible()

    await page.goto('/documents/technical-id?version=v1#passage-p1')
    await page.reload()
    await expect(page).toHaveURL(/version=v1#passage-p1$/)
    await page.goBack()
    await expect(page).toHaveURL(/\/explore\?view=map#technical-anchor$/)
    await page.goForward()
    await expect(page).toHaveURL(/\/documents\/technical-id\?version=v1#passage-p1$/)
    expect(warnings).toEqual([])
})

test('skip link and route focus remain keyboard usable', async ({ page }) => {
    await page.goto('/')
    await page.keyboard.press('Tab')
    const skip = page.getByRole('link', { name: 'Skip to main content' })
    await expect(skip).toBeFocused()
    await skip.press('Enter')
    await expect(page.locator('main#main-content')).toBeFocused()

    await page.goto('/unknown-technical-route')
    await page.getByRole('link', { name: 'Back to Home' }).click()
    await expect(page.locator('main#main-content')).toBeFocused()
    await expect(page).toHaveTitle('Beyond Angkor')
})

test('primary local font loads and external requests use the approved mock image host', async ({
    page,
}) => {
    const externalRequests: string[] = []
    page.on('request', (request) => {
        if (!request.url().startsWith('http://127.0.0.1:4173/')) {
            externalRequests.push(request.url())
        }
    })

    await page.goto('/')
    const font = await page.evaluate(async () => {
        await document.fonts.load('16px "Plus Jakarta Sans"', 'Beyond Angkor')
        await document.fonts.ready
        return {
            family: getComputedStyle(document.documentElement).fontFamily,
            loaded: document.fonts.check('16px "Plus Jakarta Sans"'),
        }
    })
    expect(font.family).toContain('Plus Jakarta Sans')
    expect(font.loaded).toBe(true)
    expect(externalRequests.every((url) => new URL(url).hostname === 'thumb.wikimedia.org')).toBe(
        true,
    )
})

test('Khmer font resolves from the local face in an isolated element', async ({ page }) => {
    await page.goto('/')
    const font = await page.evaluate(async () => {
        const element = document.createElement('span')
        element.lang = 'km'
        element.textContent = 'កម្ពុជា'
        document.body.append(element)
        const family = getComputedStyle(element).fontFamily
        const loaded = await document.fonts.load('16px "Noto Sans Khmer"', element.textContent)
        element.remove()
        return { family, faceCount: loaded.length }
    })
    expect(font.family).toContain('Noto Sans Khmer')
    expect(font.faceCount).toBeGreaterThan(0)
})
