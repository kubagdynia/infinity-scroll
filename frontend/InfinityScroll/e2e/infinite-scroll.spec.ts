import { expect, test, type Page } from '@playwright/test';

async function getLoadedCount(page: Page): Promise<number> {
  const text = await page.getByTestId('loaded-count').textContent();
  return Number(text?.trim() ?? '0');
}

async function waitForLoadedCountToIncrease(page: Page, currentCount: number) {
  await expect
    .poll(async () => getLoadedCount(page), {
      timeout: 4500,
      intervals: [250, 500, 750, 1000],
    })
    .toBeGreaterThan(currentCount);
}

test.describe('infinite scroll users page', () => {
  test('loads more users while scrolling until the last page in the classic mode', async ({
    page,
  }) => {
    await page.goto('/');
    await expect(page.getByTestId('user-card').first()).toBeVisible();

    for (let attempt = 0; attempt < 30; attempt += 1) {
      const currentCount = await getLoadedCount(page);

      if (currentCount === 500) {
        break;
      }

      await page.evaluate(() => window.scrollTo(0, document.body.scrollHeight));
      await waitForLoadedCountToIncrease(page, currentCount);
    }

    await expect(page.getByTestId('loaded-count')).toHaveText('500');
    await expect(page.getByText('All 500 users loaded.')).toBeVisible();
  });

  test('stabilizes after filling a tall viewport and does not keep requesting forever in the virtual mode', async ({
    page,
  }) => {
    let apiRequestCount = 0;

    page.on('request', (request) => {
      if (request.url().includes('/api/v1/users')) {
        apiRequestCount += 1;
      }
    });

    await page.setViewportSize({ width: 1440, height: 2200 });
    await page.goto('/virtual');
    await expect(page.getByTestId('user-card').first()).toBeVisible();
    const viewport = page.getByTestId('users-viewport');

    await viewport.evaluate((element) => {
      element.scrollTo({ top: element.scrollHeight, behavior: 'auto' });
    });
    await page.waitForTimeout(1800);

    const settledCount = apiRequestCount;

    await page.waitForTimeout(1200);

    expect(apiRequestCount).toBe(settledCount);
    expect(settledCount).toBeGreaterThanOrEqual(1);
    expect(settledCount).toBeLessThan(25);
  });

  test('handles viewport resize without entering an endless loading loop in the virtual mode', async ({
    page,
  }) => {
    let apiRequestCount = 0;

    page.on('request', (request) => {
      if (request.url().includes('/api/v1/users')) {
        apiRequestCount += 1;
      }
    });

    await page.setViewportSize({ width: 1280, height: 900 });
    await page.goto('/virtual');
    await expect(page.getByTestId('user-card').first()).toBeVisible();
    const viewport = page.getByTestId('users-viewport');

    await page.waitForTimeout(700);
    const requestsBeforeResize = apiRequestCount;

    await page.setViewportSize({ width: 1280, height: 1900 });
    await viewport.evaluate((element) => {
      element.scrollTo({ top: element.scrollHeight, behavior: 'auto' });
    });
    await page.waitForTimeout(1700);

    const settledCount = apiRequestCount;

    await page.waitForTimeout(1200);

    expect(settledCount).toBeGreaterThanOrEqual(requestsBeforeResize);
    expect(apiRequestCount).toBe(settledCount);
    expect(settledCount).toBeLessThan(25);
  });

  test('allows switching to the classic route and keeps loading on full-page scroll', async ({
    page,
  }) => {
    await page.goto('/virtual');
    await page.getByRole('link', { name: 'Classic' }).click();

    await expect(page).toHaveURL(/\/classic$/);
    await expect(page.getByTestId('user-card').first()).toBeVisible();

    const currentCount = await getLoadedCount(page);

    await page.evaluate(() => window.scrollTo(0, document.body.scrollHeight));
    await waitForLoadedCountToIncrease(page, currentCount);
  });

  test('allows switching to the ng-zorro route and keeps loading on full-page scroll', async ({
    page,
  }) => {
    await page.goto('/virtual');
    await page.getByRole('link', { name: 'ng-zorro' }).click();

    await expect(page).toHaveURL(/\/zorro$/);
    await expect(page.getByTestId('user-card').first()).toBeVisible();

    const currentCount = await getLoadedCount(page);

    await page.evaluate(() => window.scrollTo(0, document.body.scrollHeight));
    await waitForLoadedCountToIncrease(page, currentCount);
  });
});
