import { expect, test, type Page } from '@playwright/test';
import { ROUTES } from '../../domain/constants';
import { roomRoute } from '../../features/walkthrough/rooms/chain';

// Data Detective inside the museum (#35): the check starts from the figure The Planet
// displays, and the visitor's decision changes that figure, on the static export.
//
// TODO(integration): the intake record lived in the removed 2D Planet gallery. These tests are
// fixme until it is placed in the Planet room, where ARCHIVE_INTAKE_HREF already points.

const BACK = 'Back to the figure in The Planet';

function intakeRecord(page: Page) {
  return page.getByRole('region', { name: 'Archive intake' });
}

async function decide(page: Page, choice: RegExp, reason: string) {
  await expect(page).toHaveURL(new RegExp(`${ROUTES.dataDetective}$`));
  await expect(page.getByRole('heading', { level: 1, name: 'Scientific Evidence Inspector' })).toBeVisible();
  await page.getByRole('radio', { name: choice }).check();
  await page.getByRole('textbox', { name: /Rationale/ }).fill(reason);
  await page.getByRole('button', { name: 'Record decision' }).click();
}

test.fixme('the Planet figure opens its check, and each decision updates the figure', async ({ page }) => {
  await page.goto(roomRoute('planet'));
  const record = intakeRecord(page);
  await expect(record).toContainText('Synthetic training record');
  await expect(record).toContainText('71.4%');
  await expect(record.getByText('Unreviewed', { exact: true })).toBeVisible();
  await expect(record).toContainText('None yet');

  // Accept the correction: the gallery now shows the corrected figure and why.
  await record.getByRole('link', { name: 'Inspect this figure' }).click();
  await decide(page, /^Accept/, 'Row 4 repeats the solar meter export.');
  await expect(page.getByRole('status').filter({ hasText: 'Correction accepted' })).toContainText('60.0%');
  await page.getByRole('link', { name: BACK }).last().click();

  await expect(page).toHaveURL(new RegExp(`${roomRoute('planet')}#archive-intake$`));
  await expect(record).toBeInViewport();
  // Focus lands on the record, so keyboard and screen-reader visitors continue from it.
  await expect(record).toBeFocused();
  await expect(record).toContainText('60.0%');
  await expect(record.getByRole('deletion')).toContainText('71.4%');
  await expect(record.getByText('Corrected', { exact: true })).toBeVisible();
  await expect(record).toContainText('Correction accepted');
  await expect(record).toContainText('Row 4 repeats the solar meter export.');
  await expect(record).toContainText('1 decision');

  // The decision is stored: a reload shows the same figure.
  await page.reload();
  await expect(record).toContainText('60.0%');
  await expect(record.getByText('Corrected', { exact: true })).toBeVisible();
  await expect(record).toBeFocused();

  // A later rejection wins: the reported figure returns, flagged for verification.
  await record.getByRole('link', { name: 'Inspect this figure' }).click();
  await decide(page, /^Reject/, 'Ask the city whether row 4 is a second solar plant.');
  await expect(page.getByRole('status').filter({ hasText: 'Correction rejected' })).toContainText(
    'flagged for verification',
  );
  await page.getByRole('link', { name: BACK }).first().click();

  await expect(page).toHaveURL(new RegExp(`${roomRoute('planet')}#archive-intake$`));
  await expect(record).toBeFocused();
  await expect(record).toContainText('71.4%');
  await expect(record.getByRole('deletion')).toHaveCount(0);
  await expect(record.getByText('Flagged for verification', { exact: true })).toBeVisible();
  await expect(record).toContainText('Correction rejected');
  await expect(record).toContainText('Ask the city whether row 4 is a second solar plant.');
  await expect(record).toContainText('2 decisions');

  // The figure stays out of the gallery's own progress.
  await expect(page.getByText('0 of 3 stations visited')).toBeVisible();
});

test.describe('before hydration', () => {
  test.use({ javaScriptEnabled: false });

  test.fixme('the static HTML links to the check without showing a review state', async ({ page }) => {
    await page.goto(roomRoute('planet'));
    const record = intakeRecord(page);
    await expect(record).toContainText('Reading your decisions…');
    await expect(record).not.toContainText('71.4%');
    await expect(record).not.toContainText('Unreviewed');
    await expect(record.getByRole('link', { name: 'Inspect this figure' })).toHaveAttribute(
      'href',
      ROUTES.dataDetective,
    );
  });
});
