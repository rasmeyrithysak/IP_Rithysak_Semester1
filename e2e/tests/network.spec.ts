import { test, expect } from '../fixtures';
import { API_URL, WEB_URL, STATE } from '../test-env';

test('E1: shows Loading while the events are slow', async ({ page }) => {
  await page.route(`${API_URL}/events`, async (route) => {
    await new Promise((resolve) => setTimeout(resolve, 1500));
    await route.continue();
  });
  await page.goto('/');

  await expect(page.getByRole('status')).toHaveText('Loading...');
  await expect(page.getByRole('link', { name: 'Git Workshop' })).toBeVisible();
  await expect(page.getByRole('status')).toHaveCount(0);
});

test.describe('logged in as a student', () => {
  test.use({ storageState: STATE.student });

  test('E2: a 409 from the API is shown and the button works again', async ({ page, createEvent }) => {
    const event = await createEvent({ capacity: 5 });
    await page.route(`${API_URL}/events/${event.id}/bookings`, async (route) => {
      await route.fulfill({
        status: 409,
        headers: { 'access-control-allow-origin': WEB_URL },
        json: { statusCode: 409, message: 'Only 1 seat(s) left', error: 'Conflict' },
      });
    });
    await page.goto(`/events/${event.id}`);
    const book = page.getByRole('button', { name: 'Book', exact: true });
    await book.click();

    await expect(page.getByRole('alert')).toContainText('Only 1 seat(s) left');
    await expect(book).toBeEnabled();
  });
});

test.describe('expired token', () => {
  test.use({
    storageState: {
      cookies: [],
      origins: [{ origin: WEB_URL, localStorage: [{ name: 'campus-events-token', value: 'expired.token.value' }] }],
    },
  });

  test('E3: an expired token logs the user out', async ({ page }) => {
    const me = page.waitForResponse(`${API_URL}/auth/me`);
    await page.goto('/');
    expect((await me).status()).toBe(401);

    await expect(page.getByRole('link', { name: 'Log in', exact: true })).toBeVisible();
    await expect(page.getByRole('link', { name: 'Git Workshop' })).toBeVisible();
    await expect
      .poll(() => page.evaluate(() => localStorage.getItem('campus-events-token')))
      .toBeNull();
  });
});
