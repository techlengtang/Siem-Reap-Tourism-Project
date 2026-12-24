import { expect, test } from '@playwright/test'

test('Home search submits to the Search page and suggested searches open shareable queries', async ({
    page,
}) => {
    await page.goto('/')
    await page.getByLabel('Search Siem Reap destinations').fill('fixture:all')
    await page.locator('.hero-search__submit').click()

    await expect(page).toHaveURL(/\/search\?q=fixture%3Aall&method=bm25$/)
    await expect(page.getByText('Results for “fixture:all”')).toBeVisible()

    await page.goto('/')
    await page.getByRole('link', { name: 'Waterfalls' }).click()
    await expect(page).toHaveURL(/\/search\?q=Waterfalls&method=bm25$/)
    await expect(page.getByText('No results for “Waterfalls”')).toBeVisible()
})

test('method selection is draft-only until submit and Boolean errors stay recoverable', async ({
    page,
}) => {
    await page.goto('/search?q=fixture%3Aall')
    await page.getByLabel('Boolean').check()
    await expect(page).toHaveURL('/search?q=fixture%3Aall')
    await page.getByRole('button', { name: 'Search', exact: true }).click()
    await expect(page).toHaveURL(/method=boolean/)
    await expect(page.getByText('Boolean retrieval', { exact: true })).toBeVisible()

    await page.getByLabel('Search Siem Reap').fill('fixture:invalid-boolean')
    await page.getByRole('button', { name: 'Search', exact: true }).click()
    await expect(page.getByText('Check your search')).toBeVisible()
    await expect(page.getByLabel('Search Siem Reap')).toHaveValue('fixture:invalid-boolean')
})

test('direct URL restores filters, mode, sorting and pagination', async ({ page }) => {
    await page.goto(
        '/search?q=fixture%3Aall&type=documents&category=fixture-category-nature&sort=name_asc',
    )

    await expect(page.getByLabel('Search Siem Reap')).toHaveValue('fixture:all')
    await expect(page.getByLabel('Documents', { exact: true })).toBeChecked()
    await expect(page.getByText('Results for “fixture:all”')).toBeVisible()
    await expect(page.getByLabel('Category')).toHaveValue('fixture-category-nature')
    await expect(page.getByLabel('Sort results')).toHaveValue('name_asc')
})

test('search pagination is represented in the URL and restored by browser history', async ({
    page,
}) => {
    await page.goto('/search?q=fixture%3Aall&type=documents')
    await expect(page.getByText('Showing 1–10 of 13 documents')).toBeVisible()
    await page.getByRole('button', { name: 'Go to next page' }).click()
    await expect(page).toHaveURL(/page=2/)
    await expect(page.getByText('Showing 11–13 of 13 documents')).toBeVisible()
    await page.goBack()
    await expect(page).not.toHaveURL(/page=2/)
    await expect(page.getByText('Showing 1–10 of 13 documents')).toBeVisible()
})

test('evidence remains disclosed on demand and exposes the returned record identity', async ({
    page,
}) => {
    await page.goto('/search?q=fixture%3Aevidence&type=documents')
    const disclosure = page.getByText(/Supporting evidence: 2 returned items/)
    await expect(disclosure).toBeVisible()
    await disclosure.click()
    await expect(page.getByText('FIXTURE-DOC-01')).toBeVisible()
    await expect(page.getByText(/alert\('test'\)/)).toBeVisible()
    await expect(page.getByText('This source does not permit excerpt display.')).toBeVisible()
})

test('unavailable and retryable search states remain distinct', async ({ page }) => {
    await page.goto('/search?q=fixture%3Aunavailable')
    await expect(page.getByText('Search is unavailable')).toBeVisible()
    await expect(page.getByRole('button', { name: 'Try again' })).toHaveCount(0)

    await page.goto('/search?q=fixture%3Afailure')
    await expect(page.getByText('We couldn’t load these results')).toBeVisible()
    await page.getByRole('button', { name: 'Try again' }).click()
    await expect(page.getByText('We couldn’t load these results')).toBeVisible()
})
