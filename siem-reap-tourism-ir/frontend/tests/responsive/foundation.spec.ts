import { expect, test } from '@playwright/test'

const viewports = [
    { width: 320, height: 568, padding: '1.25rem', heading: '2rem' },
    { width: 768, height: 1024, padding: '2rem', heading: '2.5rem' },
    { width: 1280, height: 720, padding: '4rem', heading: '3rem' },
]

for (const viewport of viewports) {
    test(`foundation tokens and reflow at ${viewport.width}px`, async ({ page }) => {
        await page.setViewportSize(viewport)
        await page.goto('/')
        const values = await page.evaluate(() => {
            const root = getComputedStyle(document.documentElement)
            return {
                padding: root.getPropertyValue('--layout-container-padding').trim(),
                heading: root.getPropertyValue('--type-h1-size').trim(),
                documentWidth: document.documentElement.scrollWidth,
                viewportWidth: window.innerWidth,
            }
        })
        expect(values.padding).toBe(viewport.padding)
        expect(values.heading).toBe(viewport.heading)
        expect(values.documentWidth).toBeLessThanOrEqual(values.viewportWidth)
        await expect(page.getByRole('heading', { level: 1 })).toBeVisible()
        if (viewport.width === 1280) {
            await page.screenshot({ path: 'test-results/home-1280.png', fullPage: true })
        }
    })
}

test('reduced-motion preference removes the foundation duration', async ({ page }) => {
    await page.emulateMedia({ reducedMotion: 'no-preference' })
    await page.goto('/')
    const duration = () =>
        page.evaluate(() =>
            getComputedStyle(document.documentElement).getPropertyValue('--duration-normal').trim(),
        )
    expect(await duration()).toBe('180ms')

    await page.emulateMedia({ reducedMotion: 'reduce' })
    expect(await duration()).toBe('0ms')
})
