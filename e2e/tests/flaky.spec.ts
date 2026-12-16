import { test, expect } from '../fixtures';
import { STATE } from '../test-env';

test.describe('as organiser', () => {
  test.use({ storageState: STATE.organiser });

  test('F1: booking opens My bookings', async ({ page, createEvent }) => {
    const event = await createEvent({ capacity: 5 });
    await page.goto(`/events/${event.id}`);
    await page.getByLabel('Seats').fill('1');
    await page.getByRole('button', { name: 'Book' }).click();
    // Wrong: page.url() was read once, before the app navigated. toHaveURL waits.
    await expect(page).toHaveURL('/my-bookings');
  });

  test('F3: cancelling a booking', async ({ page, createEvent, organiserApi }) => {
    const event = await createEvent({ capacity: 5 });
    await organiserApi.post(`/events/${event.id}/bookings`, { data: { seats: 1 } });

    await page.goto('/my-bookings');
    const row = page.getByRole('listitem').filter({ hasText: event.title });
    // Wrong: Playwright dismisses confirm() by default, so nothing was cancelled.
    page.once('dialog', (dialog) => dialog.accept());
    await row.getByRole('button', { name: 'Cancel' }).click();
    await expect(row).toBeHidden();
  });

  test('F4: creating an event', async ({ page }) => {
    await page.goto('/events/new');
    await page.getByLabel('Title').fill(`Hack Day ${Date.now()}`);
    // Wrong: the hard-coded date is now in the past. Use a future date.
    await page.getByLabel('Starts at').fill(`${new Date().getFullYear() + 1}-11-20T10:00`);
    await page.getByLabel('Location').fill('Lab 3');
    await page.getByRole('button', { name: 'Create event' }).click();
    await expect(page).toHaveURL(/\/events\/\d+$/);
  });
});

test('F2: opening the Git Workshop', async ({ page }) => {
  await page.goto('/');
  // Wrong: the text "Workshop" matches several elements. Pick the link by name.
  await page.getByRole('link', { name: 'Git Workshop' }).click();
  await expect(page.getByRole('heading', { level: 1 })).toHaveText('Git Workshop');
});
