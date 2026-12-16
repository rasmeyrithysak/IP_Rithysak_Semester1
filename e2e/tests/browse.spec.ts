import { test, expect } from '@playwright/test';

test('B1: the Sport category shows only Football Friday', async ({ page }) => {
  await page.goto('/');
  await page.getByRole('combobox').selectOption('sport');

  await expect(page.getByRole('link', { name: 'Football Friday' })).toBeVisible();
  await expect(page.getByRole('link', { name: 'Git Workshop' })).toBeHidden();
  await expect(page.getByRole('link', { name: 'Welcome Party' })).toBeHidden();
});

test('B2: a search with no match shows a message and no cards', async ({ page }) => {
  await page.goto('/');
  await page.getByRole('searchbox').fill('zzzz-no-such-event');

  await expect(page.getByText('No events match your search.')).toBeVisible();
  await expect(page.getByRole('article')).toHaveCount(0);
});

test('B3: a full event cannot be booked', async ({ page }) => {
  await page.goto('/');
  await page.getByRole('link', { name: 'Football Friday' }).click();

  await expect(page.getByText('This event is full.')).toBeVisible();
  await expect(page.getByRole('link', { name: 'Log in to book' })).toBeHidden();
});

test('B4: unknown pages and events show not found', async ({ page }) => {
  await page.goto('/no-such-page');
  await expect(page.getByText('Page not found')).toBeVisible();

  await page.goto('/events/99999');
  await expect(page.getByText('Event 99999 not found')).toBeVisible();
});
