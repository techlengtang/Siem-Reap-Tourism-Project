import AxeBuilder from '@axe-core/playwright'
import { expect, test } from '@playwright/test'

for (const route of ['/', '/explore', '/unknown-technical-route']) {
    test(`axe checks current foundation at ${route}`, async ({ page }) => {
        await page.goto(route)
        await expect(page.locator('main#main-content')).toHaveCount(1)
        const scan = await new AxeBuilder({ page })
            .withTags(['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa', 'wcag22aa'])
            .analyze()
        expect(scan.violations).toEqual([])
    })
}
