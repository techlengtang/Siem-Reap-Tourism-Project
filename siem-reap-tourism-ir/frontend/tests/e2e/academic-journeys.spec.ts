import { expect, test } from '@playwright/test'

test('Search evidence opens its exact document version and passage', async ({ page }) => {
    await page.goto('/search?q=fixture%3Aevidence&type=documents')

    const evidence = page.getByText(/Supporting evidence:/)
    await expect(evidence).toBeVisible()
    await evidence.click()

    const readerLink = page.getByRole('link', { name: /Open exact reader version and passage/ })
    await expect(readerLink).toHaveAttribute(
        'href',
        /\/documents\/FIXTURE-DOC-\d{2}\?version=\d+#passage-/,
    )
})

test('Evaluation exports identify the selected development experiment', async ({ page }) => {
    await page.goto('/about/evaluation?experimentId=SYNTH-EXP-COMPLETE-001')

    const exportButton = page.getByRole('button', { name: 'Download CSV' })
    await expect(exportButton).toBeVisible()
    const downloadEvent = page.waitForEvent('download')
    await exportButton.click()
    const download = await downloadEvent

    expect(download.suggestedFilename()).toContain('SYNTH-EXP-COMPLETE-001')
})

test('academic pages reflow without page-level horizontal overflow at 320px', async ({ page }) => {
    await page.setViewportSize({ width: 320, height: 700 })

    for (const route of [
        '/search?q=fixture%3Aall',
        '/compare',
        '/documents',
        '/about/evaluation',
        '/about/methodology',
    ]) {
        await page.goto(route)
        const dimensions = await page.evaluate(() => ({
            documentWidth: document.documentElement.scrollWidth,
            viewportWidth: window.innerWidth,
        }))
        expect(dimensions.documentWidth, `${route} should not overflow`).toBeLessThanOrEqual(
            dimensions.viewportWidth,
        )
    }
})
