import { expect, test } from '@playwright/test'

test('manager can open dashboard and planner', async ({ page }) => {
  await page.goto('/dashboard')
  await expect(page.getByRole('heading', { name: "Today's response picture" })).toBeVisible()
  await page.getByRole('button', { name: /Generate recommendation/i }).click()
  await expect(page.getByRole('heading', { name: 'Route suggestion' })).toBeVisible()
})

test('mobile responder assessment can be opened', async ({ page }) => {
  await page.goto('/responder')
  await page.getByRole('link', { name: /New assessment/i }).click()
  await expect(page.getByRole('heading', { name: 'Emergency assessment' })).toBeVisible()
  await expect(page.getByText('Step 1 of 7')).toBeVisible()
})
